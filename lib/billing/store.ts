import { randomBytes } from "node:crypto";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import {
  MAX_FREE_TEASER_CHECKS,
  MAX_SIGNUPS_PER_IP_24H,
  canonicalizeEmail,
  isDisposableEmail,
} from "@/lib/billing/anti-abuse";
import { CREDIT_RULES, getCreditPack } from "@/lib/billing/packs";
import { hashUserPassword, verifyUserPassword } from "@/lib/billing/session";

let _client: SupabaseClient | null = null;

export function isBillingStoreConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

function db(): SupabaseClient {
  if (_client) return _client;
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error("billing_store_not_configured");
  }
  _client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return _client;
}

export interface LedgerEntry {
  id: string;
  delta: number;
  balanceAfter: number;
  kind: string;
  note: string;
  createdAt: string;
}

export interface UserJobRecord {
  id: string;
  jobId: string;
  kind: "detector" | "rewriter";
  title: string;
  status: "running" | "done" | "error";
  scoreLt20: number | null;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  isEduHk: boolean;
  credits: number;
  freeTeaserRemaining: number;
  referralCode: string;
  hasPurchased: boolean;
  referralCount: number;
  createdAt: string;
  ledger: LedgerEntry[];
  jobs: UserJobRecord[];
}

function makeReferralCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(6);
  let out = "NAT-";
  for (let i = 0; i < 6; i++) {
    out += chars[bytes[i]! % chars.length];
  }
  return out;
}

function makePromoCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(8);
  let a = "";
  let b = "";
  for (let i = 0; i < 4; i++) a += chars[bytes[i]! % chars.length];
  for (let i = 4; i < 8; i++) b += chars[bytes[i]! % chars.length];
  return `NAT-${a}-${b}`;
}

export function isEduHkEmail(email: string): boolean {
  return email.toLowerCase().trim().endsWith(".edu.hk");
}

export async function creditWallet(
  userId: string,
  delta: number,
  kind: string,
  refKey: string | null,
  note = ""
): Promise<{ applied: boolean; balance: number }> {
  const { data, error } = await db().rpc("credit_wallet", {
    p_user_id: userId,
    p_delta: delta,
    p_kind: kind,
    p_ref_key: refKey,
    p_note: note,
  });
  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  return {
    applied: Boolean(row?.applied),
    balance: Number(row?.balance ?? 0),
  };
}

export async function debitWallet(
  userId: string,
  amount: number,
  kind: string,
  refKey: string | null,
  note = ""
): Promise<{ ok: boolean; balance: number }> {
  const { data, error } = await db().rpc("debit_wallet", {
    p_user_id: userId,
    p_amount: amount,
    p_kind: kind,
    p_ref_key: refKey,
    p_note: note,
  });
  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  return {
    ok: Boolean(row?.ok),
    balance: Number(row?.balance ?? 0),
  };
}

export async function registerUser(input: {
  email: string;
  password: string;
  referralCode?: string;
  signupIp?: string | null;
  skipDisposableCheck?: boolean;
}): Promise<{ id: string; email: string }> {
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("invalid_email");
  }
  if (!input.skipDisposableCheck && isDisposableEmail(email)) {
    throw new Error("disposable_email");
  }
  if (input.password.length < 6) {
    throw new Error("password_too_short");
  }

  const canonical = canonicalizeEmail(email);
  const client = db();
  const { data: existing } = await client
    .from("user_accounts")
    .select("id")
    .or(`email.eq.${email},canonical_email.eq.${canonical}`)
    .maybeSingle();

  if (existing) {
    throw new Error("email_exists");
  }

  if (input.signupIp && !input.skipDisposableCheck) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count } = await client
      .from("user_accounts")
      .select("id", { count: "exact", head: true })
      .eq("signup_ip", input.signupIp)
      .gte("created_at", since);
    if ((count ?? 0) >= MAX_SIGNUPS_PER_IP_24H) {
      throw new Error("signup_rate_limited");
    }
  }

  let referredBy: string | null = null;
  const cleanRef = input.referralCode?.trim().toUpperCase();
  if (cleanRef) {
    const { data: referrer } = await client
      .from("user_accounts")
      .select("id")
      .eq("referral_code", cleanRef)
      .maybeSingle();
    if (referrer?.id) {
      referredBy = referrer.id as string;
    }
  }

  const isEdu = isEduHkEmail(email);
  const passwordHash = hashUserPassword(input.password);

  let createdId: string | null = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = makeReferralCode();
    const { data, error } = await client
      .from("user_accounts")
      .insert({
        email,
        canonical_email: canonical,
        signup_ip: input.signupIp ?? null,
        password_hash: passwordHash,
        is_edu_hk: isEdu,
        credits: 0,
        referral_code: code,
        referred_by: referredBy,
      })
      .select("id")
      .single();

    if (!error && data?.id) {
      createdId = data.id as string;
      break;
    }
    if (error && !error.message.includes("referral_code")) {
      throw new Error(error.message);
    }
  }

  if (!createdId) {
    throw new Error("registration_failed");
  }

  await creditWallet(
    createdId,
    CREDIT_RULES.signupBonus,
    "signup_bonus",
    `signup:${createdId}`,
    "New account welcome credits"
  );

  if (isEdu) {
    await creditWallet(
      createdId,
      CREDIT_RULES.eduHkBonus,
      "edu_bonus",
      `edu:${createdId}`,
      ".edu.hk student verification bonus"
    );
  }

  return { id: createdId, email };
}

export async function authenticateUser(input: {
  email: string;
  password: string;
}): Promise<{ id: string; email: string } | null> {
  const email = input.email.trim().toLowerCase();
  const { data, error } = await db()
    .from("user_accounts")
    .select("id, email, password_hash")
    .eq("email", email)
    .maybeSingle();

  if (error || !data) return null;
  if (!verifyUserPassword(input.password, String(data.password_hash))) {
    return null;
  }
  return { id: String(data.id), email: String(data.email) };
}

/**
 * Verifies a Supabase OAuth access token server-side and returns the
 * authenticated email (never trusts client-supplied email strings).
 */
export async function verifySupabaseAccessToken(
  accessToken: string
): Promise<{ email: string } | null> {
  const { data, error } = await db().auth.getUser(accessToken);
  if (error || !data?.user?.email) return null;
  return { email: data.user.email.trim().toLowerCase() };
}

/**
 * Finds an existing user by OAuth-verified email, or creates a new wallet
 * account with signup (+2) and .edu.hk (+5) bonuses automatically.
 */
export async function findOrCreateOAuthUser(input: {
  email: string;
  referralCode?: string;
  signupIp?: string | null;
}): Promise<{ id: string; email: string; isNew: boolean }> {
  const email = input.email.trim().toLowerCase();
  const canonical = canonicalizeEmail(email);
  const client = db();

  const { data: existing } = await client
    .from("user_accounts")
    .select("id, email")
    .or(`email.eq.${email},canonical_email.eq.${canonical}`)
    .maybeSingle();

  if (existing?.id) {
    return {
      id: String(existing.id),
      email: String(existing.email),
      isNew: false,
    };
  }

  const randomPassword = randomBytes(24).toString("hex");
  const created = await registerUser({
    email,
    password: randomPassword,
    referralCode: input.referralCode,
    signupIp: input.signupIp,
    skipDisposableCheck: true,
  });
  return { id: created.id, email: created.email, isNew: true };
}

/**
 * Consumes 1 of the user's 2 free teaser checks (summary + 1st risky sentence
 * highlighted, rest blurred) when their credit balance is 0.
 */
export async function consumeFreeTeaserCheck(
  userId: string
): Promise<{ ok: boolean; remaining: number }> {
  const client = db();
  const { data: user } = await client
    .from("user_accounts")
    .select("free_teaser_used")
    .eq("id", userId)
    .maybeSingle();

  const used = Number(user?.free_teaser_used ?? MAX_FREE_TEASER_CHECKS);
  if (used >= MAX_FREE_TEASER_CHECKS) {
    return { ok: false, remaining: 0 };
  }

  const { data: updated } = await client
    .from("user_accounts")
    .update({
      free_teaser_used: used + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .eq("free_teaser_used", used)
    .select("free_teaser_used")
    .maybeSingle();

  if (!updated) {
    return { ok: false, remaining: 0 };
  }
  const nowUsed = Number(updated.free_teaser_used);
  return { ok: true, remaining: Math.max(0, MAX_FREE_TEASER_CHECKS - nowUsed) };
}

export async function refundFreeTeaserCheck(userId: string): Promise<void> {
  const client = db();
  const { data: user } = await client
    .from("user_accounts")
    .select("free_teaser_used")
    .eq("id", userId)
    .maybeSingle();
  const used = Number(user?.free_teaser_used ?? 0);
  if (used > 0) {
    await client
      .from("user_accounts")
      .update({ free_teaser_used: used - 1 })
      .eq("id", userId)
      .eq("free_teaser_used", used);
  }
}

export async function getUserProfile(
  userId: string
): Promise<UserProfile | null> {
  const client = db();
  const { data: user, error } = await client
    .from("user_accounts")
    .select(
      "id, email, is_edu_hk, credits, free_teaser_used, referral_code, has_purchased, created_at"
    )
    .eq("id", userId)
    .maybeSingle();

  if (error || !user) return null;

  const [{ data: ledgerRows }, { count: referralCount }, { data: jobRows }] =
    await Promise.all([
      client
        .from("credit_ledger")
        .select("id, delta, balance_after, kind, note, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50),
      client
        .from("user_accounts")
        .select("id", { count: "exact", head: true })
        .eq("referred_by", userId)
        .eq("referral_rewarded", true),
      client
        .from("user_jobs")
        .select("id, job_id, kind, title, status, score_lt20, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(25),
    ]);

  const teaserUsed = Number(user.free_teaser_used ?? 0);

  return {
    id: String(user.id),
    email: String(user.email),
    isEduHk: Boolean(user.is_edu_hk),
    credits: Number(user.credits ?? 0),
    freeTeaserRemaining: Math.max(0, MAX_FREE_TEASER_CHECKS - teaserUsed),
    referralCode: String(user.referral_code),
    hasPurchased: Boolean(user.has_purchased),
    referralCount: Number(referralCount ?? 0),
    createdAt: String(user.created_at),
    ledger: (ledgerRows ?? []).map((row) => ({
      id: String(row.id),
      delta: Number(row.delta),
      balanceAfter: Number(row.balance_after),
      kind: String(row.kind),
      note: String(row.note ?? ""),
      createdAt: String(row.created_at),
    })),
    jobs: (jobRows ?? []).map((row) => ({
      id: String(row.id),
      jobId: String(row.job_id),
      kind: row.kind === "rewriter" ? "rewriter" : "detector",
      title: String(row.title ?? ""),
      status:
        row.status === "done"
          ? "done"
          : row.status === "error"
            ? "error"
            : "running",
      scoreLt20:
        row.score_lt20 === null || row.score_lt20 === undefined
          ? null
          : Number(row.score_lt20),
      createdAt: String(row.created_at),
    })),
  };
}

export async function recordUserJob(input: {
  userId: string;
  jobId: string;
  kind: "detector" | "rewriter";
  title: string;
}) {
  if (!isBillingStoreConfigured()) return;
  const client = db();
  await client.from("user_jobs").upsert(
    {
      user_id: input.userId,
      job_id: input.jobId,
      kind: input.kind,
      title: input.title.slice(0, 120),
      status: "running",
    },
    { onConflict: "user_id,job_id" }
  );
}

export async function updateUserJob(input: {
  userId: string;
  jobId: string;
  status: "done" | "error";
  scoreLt20?: number | null;
}) {
  if (!isBillingStoreConfigured()) return;
  const client = db();
  await client
    .from("user_jobs")
    .update({
      status: input.status,
      score_lt20: input.scoreLt20 ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", input.userId)
    .eq("job_id", input.jobId);
}

/**
 * Triggers the bilateral +10/+10 referral reward on a referred user's
 * first paid top-up (Stripe checkout or paid redeem code).
 */
async function triggerReferralRewardIfEligible(userId: string) {
  const client = db();
  const { data: user } = await client
    .from("user_accounts")
    .select("id, referred_by, referral_rewarded")
    .eq("id", userId)
    .maybeSingle();

  if (!user || !user.referred_by || user.referral_rewarded) return;

  // Claim atomically so concurrent webhooks cannot trigger twice
  const { data: claimed } = await client
    .from("user_accounts")
    .update({ referral_rewarded: true, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .eq("referral_rewarded", false)
    .select("id, referred_by")
    .maybeSingle();

  if (!claimed?.referred_by) return;

  const referrerId = String(claimed.referred_by);
  await Promise.all([
    creditWallet(
      userId,
      CREDIT_RULES.referralBonusEach,
      "referral_bonus",
      `ref:referee:${userId}`,
      "First top-up referral bonus"
    ),
    creditWallet(
      referrerId,
      CREDIT_RULES.referralBonusEach,
      "referral_bonus",
      `ref:referrer:${userId}`,
      "Friend completed first top-up"
    ),
  ]);
}

export async function fulfillStripeGachaTopup(input: {
  userId: string;
  sessionId: string;
  quantity: number;
  bonusCredits: number;
}): Promise<{ applied: boolean; balance: number }> {
  const qty = Math.max(1, Math.min(20, Math.floor(input.quantity)));
  const bonus = Math.max(0, Math.min(2, Math.floor(input.bonusCredits)));
  const totalPrice = qty * 5;

  const client = db();
  const { data: user } = await client
    .from("user_accounts")
    .select("id, has_purchased")
    .eq("id", input.userId)
    .maybeSingle();

  if (!user) throw new Error("user_not_found");

  const main = await creditWallet(
    input.userId,
    qty,
    "stripe_topup",
    `stripe:${input.sessionId}`,
    `單點扭蛋儲值 ×${qty} (HK$${totalPrice})`
  );

  let finalBalance = main.balance;

  if (main.applied) {
    if (bonus > 0) {
      const bRes = await creditWallet(
        input.userId,
        bonus,
        "first_topup_bonus",
        `gacha_bonus:${input.sessionId}`,
        `扭蛋隱藏金蛋獎勵 (+${bonus})`
      );
      finalBalance = bRes.balance;
    }

    if (!user.has_purchased && qty >= 3) {
      await client
        .from("user_accounts")
        .update({ has_purchased: true, updated_at: new Date().toISOString() })
        .eq("id", input.userId);
      await triggerReferralRewardIfEligible(input.userId);
    }
  }

  return { applied: main.applied, balance: finalBalance };
}

export async function fulfillStripeTopup(input: {
  userId: string;
  packId: string;
  sessionId: string;
}): Promise<{ applied: boolean; balance: number }> {
  const pack = getCreditPack(input.packId);
  if (!pack) throw new Error("unknown_pack");

  const client = db();
  const { data: user } = await client
    .from("user_accounts")
    .select("id, has_purchased")
    .eq("id", input.userId)
    .maybeSingle();

  if (!user) throw new Error("user_not_found");

  const isFirstPurchase = !user.has_purchased;

  const main = await creditWallet(
    input.userId,
    pack.credits,
    "stripe_topup",
    `stripe:${input.sessionId}`,
    `${pack.name.zh} (HK$${pack.priceHkd})`
  );

  let finalBalance = main.balance;

  if (main.applied) {
    if (isFirstPurchase) {
      await client
        .from("user_accounts")
        .update({ has_purchased: true, updated_at: new Date().toISOString() })
        .eq("id", input.userId);

      if (pack.firstTopupBonus > 0) {
        const bonus = await creditWallet(
          input.userId,
          pack.firstTopupBonus,
          "first_topup_bonus",
          `first_bonus:${input.userId}`,
          `${pack.name.zh} first top-up bonus`
        );
        finalBalance = bonus.balance;
      }

      await triggerReferralRewardIfEligible(input.userId);
    }
  }

  return { applied: main.applied, balance: finalBalance };
}

export async function redeemPromoCode(input: {
  userId: string;
  code: string;
}): Promise<{ credits: number; balance: number }> {
  const code = input.code.trim().toUpperCase();
  if (!code) throw new Error("invalid_code");

  const client = db();
  const { data, error } = await client.rpc("redeem_promo_code", {
    p_user_id: input.userId,
    p_code: code,
  });

  if (error) {
    throw new Error(error.message || "redeem_failed");
  }

  const row = (Array.isArray(data) ? data[0] : data) as {
    ok?: boolean;
    error_code?: string | null;
    credits?: number;
    balance?: number;
  } | null;

  if (!row?.ok) {
    throw new Error(row?.error_code || "redeem_failed");
  }

  const credits = Number(row.credits ?? 0);
  const balance = Number(row.balance ?? 0);

  // Mark as purchased & trigger referral if code grants >= 5 credits (paid pack)
  if (credits >= 5) {
    await client
      .from("user_accounts")
      .update({ has_purchased: true, updated_at: new Date().toISOString() })
      .eq("id", input.userId);
    await triggerReferralRewardIfEligible(input.userId);
  }

  return { credits, balance };
}

export async function createRedeemCode(input: {
  credits: number;
  maxUses?: number;
  note?: string;
  createdBy: string;
}): Promise<{ code: string; credits: number; maxUses: number }> {
  const credits = Math.max(1, Math.min(500, Math.floor(input.credits)));
  const maxUses = Math.max(1, Math.min(1000, Math.floor(input.maxUses ?? 1)));
  const code = makePromoCode();

  const { error } = await db().from("redeem_codes").insert({
    code,
    credits,
    max_uses: maxUses,
    note: (input.note ?? "").slice(0, 120),
    created_by: input.createdBy,
  });

  if (error) throw new Error(error.message);
  return { code, credits, maxUses };
}
