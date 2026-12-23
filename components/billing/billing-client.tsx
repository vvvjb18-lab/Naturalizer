"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Gift,
  GraduationCap,
  Loader2,
  LogOut,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { useAuth } from "@/components/auth-provider";
import { GachaDispenser } from "@/components/billing/gacha-dispenser";
import { WalletBillingIcon } from "@/components/brand-icons";
import { useSite } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { CreditPack } from "@/lib/billing/packs";
import type { UserProfile } from "@/lib/billing/store";
import { cn } from "@/lib/utils";

interface MeResponse {
  user: UserProfile | null;
  billingEnforced: boolean;
  stripeEnabled: boolean;
  storeEnabled: boolean;
  packs: CreditPack[];
}

export function BillingClient() {
  const { locale } = useSite();
  const { refreshUser } = useAuth();
  const router = useRouter();
  const zh = locale === "zh";
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MeResponse | null>(null);
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");

  const [checkoutPack, setCheckoutPack] = useState<string | null>(null);
  const [billingMsg, setBillingMsg] = useState("");
  const [billingErr, setBillingErr] = useState("");
  const [gachaReveal, setGachaReveal] = useState<{
    qty: number;
    bonus: number;
  } | null>(null);

  const [redeemInput, setRedeemInput] = useState("");
  const [redeemBusy, setRedeemBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadMe = useCallback(async () => {
    try {
      const res = await fetch("/api/billing/me", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as MeResponse;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) setReferralCode(ref.toUpperCase());

    const status = searchParams.get("status");
    if (status === "success") {
      const isGacha = searchParams.get("gacha") === "1";
      const gQty = Number(searchParams.get("qty") ?? 0);
      const gBonus = Number(searchParams.get("bonus") ?? 0);
      if (isGacha && gQty > 0) {
        setGachaReveal({ qty: gQty, bonus: Math.max(0, gBonus) });
      }
      setBillingMsg(
        isGacha && gQty > 0
          ? zh
            ? gBonus > 0
              ? `扭蛋開啟成功！獲得 ${gQty} 點＋隱藏金蛋驚喜 +${gBonus} 點（共 ${gQty + gBonus} 點已入帳）。`
              : `扭蛋開啟成功！已入帳 ${gQty} 點至你的錢包。`
            : gBonus > 0
              ? `Capsule opened! +${gQty} credits + ${gBonus} Golden Bonus (${gQty + gBonus} total) credited.`
              : `Capsule opened! +${gQty} credits added to your wallet.`
          : zh
            ? "付款已完成！點數已自動入帳（若尚未顯示請稍候數秒重新整理）。"
            : "Payment complete! Credits have been added to your wallet."
      );
    } else if (status === "cancelled") {
      setBillingErr(
        zh ? "已取消本次付款，未有扣款。" : "Checkout was cancelled."
      );
    }

    const oauthError = searchParams.get("oauth_error");
    if (oauthError) {
      setAuthError(
        zh
          ? "一鍵登入尚未在 Supabase 啟用該供應商，請先改用下方電郵登入，或在 Supabase 開通 Google / Microsoft OAuth。"
          : "This OAuth provider is not enabled yet. Please use email sign-in below."
      );
    }

    loadMe();
  }, [loadMe, searchParams, zh]);

  async function handleAuth(e: FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const endpoint =
        authMode === "register" ? "/api/auth/register" : "/api/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          referralCode: authMode === "register" ? referralCode : undefined,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        user?: UserProfile;
        error?: string;
      } | null;

      if (!res.ok) {
        const code = json?.error || "error";
        const map: Record<string, string> = zh
          ? {
              invalid_email: "請輸入有效的電郵地址。",
              disposable_email:
                "不支援臨時／免洗電郵，請使用常用電郵（如 Gmail、Outlook、iCloud 或大學電郵）或 Google 一鍵登入。",
              signup_rate_limited:
                "此網絡 24 小時內已建立多個帳戶，請使用原有帳戶登入，或改用 Google 一鍵登入。",
              password_too_short: "密碼最少需要 6 個字元。",
              email_exists: "此電郵已註冊，請切換至「登入」。",
              invalid_credentials: "電郵或密碼不正確。",
              billing_not_configured: "點數資料庫尚未初始化。",
            }
          : {
              invalid_email: "Please enter a valid email address.",
              disposable_email:
                "Disposable / temporary emails are not allowed. Please use a regular email (Gmail, Outlook, iCloud, university) or Google sign-in.",
              signup_rate_limited:
                "Too many sign-ups from this network in the last 24h. Please sign in to your existing account or use Google sign-in.",
              password_too_short: "Password must be at least 6 characters.",
              email_exists: "This email is already registered. Please sign in.",
              invalid_credentials: "Invalid email or password.",
              billing_not_configured: "Billing database is not configured yet.",
            };
        setAuthError(map[code] || (zh ? "操作失敗，請稍後再試。" : "Something went wrong."));
        return;
      }

      setPassword("");
      await Promise.all([loadMe(), refreshUser()]);
      router.replace("/dashboard");
      router.refresh();
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await Promise.all([loadMe(), refreshUser()]);
  }

  async function handleCheckout(packId: string, quantity?: number) {
    setBillingErr("");
    setBillingMsg("");
    setCheckoutPack(packId);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(quantity ? { packId, quantity } : { packId }),
      });
      const json = (await res.json().catch(() => null)) as {
        url?: string;
        error?: string;
      } | null;

      if (!res.ok || !json?.url) {
        if (json?.error === "stripe_not_configured") {
          setBillingErr(
            zh
              ? "Stripe 個人商戶金鑰尚未填入 Vercel。目前測試期免費體驗，亦可先用下方「兌換碼充值」。"
              : "Stripe checkout is not enabled yet. Testing is currently free, or use a redeem code below."
          );
        } else {
          setBillingErr(
            zh
              ? "無法開啟付款頁面，請稍後再試。"
              : "Could not start checkout. Please try again."
          );
        }
        return;
      }

      window.location.href = json.url;
    } finally {
      setCheckoutPack(null);
    }
  }

  async function handleRedeem(e: FormEvent) {
    e.preventDefault();
    if (!redeemInput.trim()) return;
    setBillingErr("");
    setBillingMsg("");
    setRedeemBusy(true);
    try {
      const res = await fetch("/api/billing/redeem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: redeemInput }),
      });
      const json = (await res.json().catch(() => null)) as {
        credits?: number;
        balance?: number;
        error?: string;
      } | null;

      if (!res.ok) {
        const code = json?.error || "error";
        const map: Record<string, string> = zh
          ? {
              code_not_found: "找不到此兌換碼，請檢查拼寫。",
              code_expired: "此兌換碼已過期。",
              code_exhausted: "此兌換碼已被領完。",
              code_already_used: "你已經使用過此兌換碼。",
            }
          : {
              code_not_found: "Code not found.",
              code_expired: "This code has expired.",
              code_exhausted: "This code has reached its usage limit.",
              code_already_used: "You have already redeemed this code.",
            };
        setBillingErr(map[code] || (zh ? "兌換失敗，請檢查兌換碼。" : "Could not redeem code."));
        return;
      }

      setRedeemInput("");
      setBillingMsg(
        zh
          ? `兌換成功！已入帳 +${json?.credits ?? 0} 點，目前餘額 ${json?.balance ?? 0} 點。`
          : `Redeemed +${json?.credits ?? 0} credits! New balance: ${json?.balance ?? 0}.`
      );
      await Promise.all([loadMe(), refreshUser()]);
    } finally {
      setRedeemBusy(false);
    }
  }

  function copyReferral(code: string) {
    const url = `${window.location.origin}/billing?ref=${code}`;
    navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const user = data?.user ?? null;
  const packs = data?.packs ?? [];

  const isWorkspace = Boolean(user);

  return (
    <section
      className={cn(
        isWorkspace
          ? "min-h-full bg-background"
          : "border-b border-border/60 bg-muted/30"
      )}
    >
      {isWorkspace ? (
        <div className="surface-glass sticky top-14 z-30 border-b border-border/70 dark:border-white/[0.07] lg:top-0">
          <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/15">
                <WalletBillingIcon className="h-[18px] w-[18px]" />
              </span>
              <h1 className="truncate text-base font-semibold tracking-tight text-foreground">
                {zh ? "點數儲值與邀請優惠" : "Credits & Referrals"}
              </h1>
              <span className="hidden rounded-full border border-border/80 bg-card/80 px-2.5 py-0.5 text-[11px] text-muted-foreground sm:inline-flex">
                {zh
                  ? "透明計費：AI 預檢 1 點 · 自動改寫 5 點 · 點數包永久有效"
                  : "1 cr AI Pre-screen · 5 cr Rewrite · Credit packs never expire"}
              </span>
            </div>
          </div>
        </div>
      ) : null}

      <div
        className={cn(
          "mx-auto w-full",
          isWorkspace
            ? "max-w-5xl px-4 py-6 sm:px-8"
            : "max-w-6xl px-6 py-16 md:py-24"
        )}
      >
        {!isWorkspace ? (
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary">
              <Coins className="h-3.5 w-3.5" aria-hidden="true" />
              {zh
                ? data?.billingEnforced
                  ? "點數錢包 · 一次買斷不續費"
                  : "臨時測試期免費 · 點數系統已就緒"
                : data?.billingEnforced
                  ? "Credits Wallet · One-time top-up"
                  : "Free during testing · Credits system ready"}
            </div>
            <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
              {zh ? "點數儲值與邀請優惠" : "Credits & Referral Rewards"}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {zh
                ? "不按字數跳錶：1 點＝1 次全篇 Turnitin 逐句高亮預檢，5 點＝1 篇全自動降 AI 改寫（未達 <20% 免費同稿重試一次）。支援 AlipayHK、Apple Pay、信用卡與 WeChat Pay。"
                : "Flat per-action credits: 1 credit = 1 full highlighted Turnitin pre-screen, 5 credits = 1 full automated rewrite (1 free same-draft re-tune if <20% not met). Supports AlipayHK, Apple Pay, Cards & WeChat Pay."}
            </p>
          </div>
        ) : null}

        {loading ? (
          <div className="mt-12 flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : !user ? (
          <div className="mx-auto mt-12 grid max-w-4xl gap-6 lg:grid-cols-[1fr_0.95fr]">
            <Card className="p-6 shadow-none sm:p-7">
              <div className="space-y-2.5">
                <a
                  href={`/api/auth/oauth?provider=google${
                    referralCode
                      ? `&ref=${encodeURIComponent(referralCode)}`
                      : ""
                  }`}
                  className="flex h-10 w-full items-center justify-center gap-2.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:bg-muted/60"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.09A12 12 0 0 0 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.09c.95-2.84 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  {zh ? "使用 Google 帳戶一鍵登入" : "Continue with Google"}
                </a>
              </div>

              <div className="my-5 flex items-center gap-3 text-[11px] text-muted-foreground">
                <div className="h-px flex-1 bg-border" />
                <span>{zh ? "或使用電郵密碼" : "or with email & password"}</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="inline-flex rounded-lg bg-muted p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setAuthError("");
                  }}
                  className={cn(
                    "rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors",
                    authMode === "register"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {zh ? "免費註冊（送體驗點）" : "Sign up (free credits)"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError("");
                  }}
                  className={cn(
                    "rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors",
                    authMode === "login"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {zh ? "登入帳戶" : "Sign in"}
                </button>
              </div>

              <form onSubmit={handleAuth} className="mt-5 space-y-4">
                <div>
                  <label className="text-xs font-medium text-foreground">
                    {zh ? "電郵地址" : "Email"}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@connect.hku.hk"
                    className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground">
                    {zh ? "密碼（至少 6 位）" : "Password (min 6 chars)"}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20"
                  />
                </div>
                {authMode === "register" ? (
                  <div>
                    <label className="text-xs font-medium text-foreground">
                      {zh ? "邀請碼（可選）" : "Referral code (optional)"}
                    </label>
                    <input
                      type="text"
                      value={referralCode}
                      onChange={(e) =>
                        setReferralCode(e.target.value.toUpperCase())
                      }
                      placeholder="NAT-XXXXXX"
                      className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm uppercase outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20"
                    />
                  </div>
                ) : null}

                {authError ? (
                  <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{authError}</span>
                  </div>
                ) : null}

                <Button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-full"
                >
                  {authBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  {authMode === "register"
                    ? zh
                      ? "建立帳戶並領取免費點數"
                      : "Create account & claim credits"
                    : zh
                      ? "登入"
                      : "Sign in"}
                </Button>
              </form>
            </Card>

            <div className="flex flex-col gap-4">
              <Card className="border-primary/15 bg-primary/[0.04] p-6 shadow-none">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Gift className="h-4 w-4 text-primary" />
                  {zh ? "開戶即享點數優惠" : "Instant welcome bonuses"}
                </div>
                <ul className="mt-4 space-y-3 text-xs leading-relaxed text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>
                      <strong className="text-foreground">
                        {zh ? "註冊即送 1 點" : "+1 free credit on sign-up"}
                      </strong>
                      {zh
                        ? "（免費體驗 1 次完整逐句高亮預檢）"
                        : " (1 full highlighted pre-screen)"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>
                      <strong className="text-foreground">
                        {zh
                          ? ".edu.hk 學生電郵額外送 2 點"
                          : "+2 extra credits for .edu.hk emails"}
                      </strong>
                      {zh ? "（合計 3 點免費體驗）" : " (3 credits total)"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>
                      <strong className="text-foreground">
                        {zh
                          ? "邀請同學雙方各得 +3 點"
                          : "+3 credits each on friend's first top-up"}
                      </strong>
                      {zh
                        ? "（好友首充後自動入帳）"
                        : " (credited automatically)"}
                    </span>
                  </li>
                </ul>
              </Card>
            </div>
          </div>
        ) : (
          <div className="mt-10 space-y-6">
            {billingMsg ? (
              <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/10 px-4 py-3 text-xs font-medium text-primary">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{billingMsg}</span>
              </div>
            ) : null}
            {billingErr ? (
              <div className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{billingErr}</span>
              </div>
            ) : null}

            <Card className="flex flex-col justify-between gap-5 p-6 shadow-none sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {user.email}
                  </span>
                  {user.isEduHk ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                      <GraduationCap className="h-3 w-3" />
                      .edu.hk
                    </span>
                  ) : null}
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-4xl font-semibold tabular-nums tracking-tight text-foreground">
                    {user.credits}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {zh ? "可用點數" : "credits available"}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button asChild size="sm" className="rounded-full">
                  <Link href="/rewriter">
                    {zh ? "前往自動改寫" : "AI Rewriter"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="rounded-full"
                >
                  <Link href="/detector">
                    {zh ? "AI 風險預檢" : "AI Pre-screen"}
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleLogout}
                  className="rounded-full text-muted-foreground"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {zh ? "登出" : "Sign out"}
                </Button>
              </div>
            </Card>

            <div className="rounded-2xl bg-foreground px-5 py-4 text-background sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                  <p className="text-sm font-medium">
                    {zh
                      ? "線上即時自動入點 · 免平台手續費（Apple Pay / 信用卡 / Alipay / WeChat Pay）"
                      : "Instant Automated Top-Up · Zero Platform Fee (Apple Pay / Card / Alipay / WeChat Pay)"}
                  </p>
                </div>
                <span className="rounded-full bg-background/15 px-2.5 py-0.5 text-[11px] font-medium">
                  {zh
                    ? "點數包永久有效 · 系統故障全額退點"
                    : "Credit packs never expire · Auto-refund on error"}
                </span>
              </div>
              {!user.hasPurchased ? (
                <p className="mt-1.5 text-xs text-background/75">
                  {zh
                    ? "首購禮遇已自動啟用：首次訂閱「Pro 月費 HK$58/月」首月加送 +5 點（共 35 點），「70 點學期大包 HK$128」加送 +5 點（共 75 點），無需輸入優惠碼。"
                    : "First-purchase bonus active: +5 credits on Pro Monthly (HK$58/mo → 35 credits) and +5 on 70-Credit Semester Pack (HK$128 → 75 credits) automatically."}
                </p>
              ) : null}
            </div>

            {gachaReveal ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-500/12 via-primary/8 to-emerald-500/10 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {zh
                        ? gachaReveal.bonus > 0
                          ? `🎉 抽中隱藏金蛋！共獲得 +${gachaReveal.qty + gachaReveal.bonus} 點`
                          : `🎉 扭蛋開啟成功！獲得 +${gachaReveal.qty} 點`
                        : gachaReveal.bonus > 0
                          ? `Golden Capsule Unlocked! +${gachaReveal.qty + gachaReveal.bonus} credits`
                          : `Capsule Opened! +${gachaReveal.qty} credits`}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {zh
                        ? gachaReveal.bonus > 0
                          ? `基礎 ${gachaReveal.qty} 點 ＋ 隱藏金蛋驚喜 +${gachaReveal.bonus} 點，已自動匯入錢包。`
                          : "點數永久有效，隨時可用於 AI 預檢或自動改寫。"
                        : gachaReveal.bonus > 0
                          ? `${gachaReveal.qty} base + ${gachaReveal.bonus} golden bonus credited to your wallet.`
                          : "Credits never expire — ready for your next scan or rewrite."}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setGachaReveal(null)}
                  className="rounded-full text-xs"
                >
                  {zh ? "收下點數" : "Got it"}
                </Button>
              </div>
            ) : null}

            <GachaDispenser
              zh={zh}
              disabled={checkoutPack !== null}
              onSpinCheckout={(quantity) =>
                handleCheckout("gacha_credit", quantity)
              }
            />

            <div className="grid gap-5 md:grid-cols-3">
              {packs.map((pack) => (
                <Card
                  key={pack.id}
                  className={cn(
                    "flex flex-col justify-between p-6 shadow-none",
                    pack.featured
                      ? "border-primary bg-primary/[0.03] ring-1 ring-primary/25"
                      : "border-border bg-card"
                  )}
                >
                  <div>
                    <div className="flex min-h-[24px] items-center justify-between gap-2">
                      <h2 className="text-base font-semibold text-foreground">
                        {zh ? pack.name.zh : pack.name.en}
                      </h2>
                      {(zh ? pack.badge.zh : pack.badge.en) ? (
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                            pack.featured
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {zh ? pack.badge.zh : pack.badge.en}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-4xl font-semibold tabular-nums tracking-tight text-foreground">
                        HK${pack.priceHkd}
                      </span>
                      {pack.billingMode === "subscription" ? (
                        <span className="text-xs font-medium text-muted-foreground">
                          {zh ? "/ 月" : "/ mo"}
                        </span>
                      ) : null}
                      <span className="text-xs font-medium text-primary">
                        {pack.credits}
                        {!user.hasPurchased && pack.firstTopupBonus > 0
                          ? ` + ${pack.firstTopupBonus}`
                          : ""}{" "}
                        {zh
                          ? pack.billingMode === "subscription"
                            ? "點/月"
                            : "點"
                          : pack.billingMode === "subscription"
                            ? "cr/mo"
                            : "credits"}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                      {zh ? pack.summary.zh : pack.summary.en}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant={pack.featured ? "default" : "outline"}
                    disabled={checkoutPack !== null}
                    onClick={() => handleCheckout(pack.id)}
                    className="mt-6 w-full rounded-full"
                  >
                    {checkoutPack === pack.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    {pack.billingMode === "subscription"
                      ? zh
                        ? "訂閱月費 Pro"
                        : "Subscribe Monthly Pro"
                      : zh
                        ? "Stripe 安全結帳"
                        : "Checkout with Stripe"}
                  </Button>
                </Card>
              ))}
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Card className="p-6 shadow-none">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Users className="h-4 w-4 text-primary" />
                  {zh
                    ? "邀請同學 · 雙方各得 +3 點"
                    : "Invite friends · +3 credits each"}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {zh
                    ? "分享專屬連結給同學；對方註冊並完成首次充值後，系統自動為你與好友各加 3 點（足夠免費做 3 次逐句高亮預檢，無上限）。"
                    : "Share your link. When a friend signs up and completes their first top-up, you both receive +3 credits automatically (no cap)."}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <code className="flex-1 truncate rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground">
                    {user.referralCode}
                  </code>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => copyReferral(user.referralCode)}
                    className="rounded-full"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied
                      ? zh
                        ? "已複製連結"
                        : "Copied"
                      : zh
                        ? "複製邀請連結"
                        : "Copy link"}
                  </Button>
                </div>
                <p className="mt-3 text-[11px] text-muted-foreground">
                  {zh
                    ? `已成功邀請：${user.referralCount} 人（累計已領 ${user.referralCount * 3} 點）`
                    : `Successful referrals: ${user.referralCount} (+${user.referralCount * 3} credits earned)`}
                </p>
              </Card>

              <Card className="p-6 shadow-none">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Ticket className="h-4 w-4 text-primary" />
                  {zh
                    ? "兌換碼充值（FPS / PayMe / 優惠碼）"
                    : "Redeem code (FPS / PayMe / Promo)"}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {zh
                    ? "透過 FPS、PayMe 或活動取得的點數兌換碼，貼上即可即時自動入帳。"
                    : "Have a code from FPS, PayMe, or a promotion? Paste it here to credit your wallet instantly."}
                </p>
                <form onSubmit={handleRedeem} className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={redeemInput}
                    onChange={(e) =>
                      setRedeemInput(e.target.value.toUpperCase())
                    }
                    placeholder="NAT-XXXX-XXXX"
                    className="h-9 flex-1 rounded-xl border border-input bg-background px-3 text-xs uppercase outline-none focus-visible:border-primary"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={redeemBusy || !redeemInput.trim()}
                    className="rounded-full"
                  >
                    {redeemBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    {zh ? "立即兌換" : "Redeem"}
                  </Button>
                </form>
              </Card>
            </div>

            {user.ledger.length > 0 ? (
              <Card className="overflow-hidden shadow-none">
                <div className="border-b border-border px-5 py-3.5 text-sm font-medium text-foreground">
                  {zh ? "最近點數紀錄" : "Recent credit activity"}
                </div>
                <div className="divide-y divide-border text-xs">
                  {user.ledger.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center justify-between gap-3 px-5 py-3"
                    >
                      <div>
                        <p className="font-medium text-foreground">
                          {row.note || row.kind}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {new Date(row.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right tabular-nums">
                        <span
                          className={cn(
                            "font-semibold",
                            row.delta >= 0 ? "text-primary" : "text-foreground"
                          )}
                        >
                          {row.delta >= 0 ? `+${row.delta}` : row.delta}
                        </span>
                        <p className="text-[10px] text-muted-foreground">
                          {zh ? "餘額" : "Bal"} {row.balanceAfter}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
