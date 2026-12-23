/**
 * Single source of truth for Naturalizer Vibe-Coding Hybrid Pricing (HKD):
 *
 * Zero task-count naming confusion — every pack leads with its exact credit
 * count & transparent mix-and-match rule (1 cr = AI Scan · 5 cr = Full Rewrite):
 * - 8 點輕量包 (HK$28 one-time, 8 credits): bubble-tea impulse entry (90.7% net AlipayHK),
 *   naturally leaves 2 usable scan credits after 1 rewrite (5) + 1 verify (1)
 * - Pro 月費方案 (HK$58/mo auto-renew, 30 credits/mo): recurring MRR (Card / Apple Pay)
 * - 70 點學期大包 (HK$128 one-time, 70 credits): Hero pack, never expires, AlipayHK-ready
 */

export type CreditPackId =
  | "single_pack"
  | "monthly_pro"
  | "semester_pass"
  | "duo_pack"
  | "final_pack";

export interface CreditPack {
  id: CreditPackId;
  /** "payment" for one-time never-expiring packs; "subscription" for monthly recurring. */
  billingMode: "payment" | "subscription";
  /** HKD integer price (e.g. 28, 58, 128). */
  priceHkd: number;
  /** Stripe unit_amount in HK cents. */
  unitAmountCents: number;
  /** Base credits granted per purchase / billing cycle. */
  credits: number;
  /** Extra bonus credits on a user's very first purchase of this pack. */
  firstTopupBonus: number;
  featured: boolean;
  name: { zh: string; en: string };
  badge: { zh: string; en: string };
  summary: { zh: string; en: string };
}

export const GACHA_CREDIT = {
  id: "gacha_credit",
  unitPriceHkd: 5,
  unitAmountCents: 500,
  minQty: 1,
  maxQty: 20,
  surpriseMinQty: 2,
  guaranteedBonusQty: 5,
} as const;

export const CREDIT_RULES = {
  signupBonus: 2,
  eduHkBonus: 2,
  referralBonusEach: 3,
  detectorCost: 1,
  rewriterCost: 5,
  rewriterAlreadySafeRefund: 4,
  rewriterFullRefund: 5,
} as const;

export const CREDIT_PACKS: readonly CreditPack[] = [
  {
    id: "single_pack",
    billingMode: "payment",
    priceHkd: 28,
    unitAmountCents: 2800,
    credits: 8,
    firstTopupBonus: 0,
    featured: false,
    name: { zh: "8 點輕量包", en: "Mini · 8 Credits" },
    badge: { zh: "一次買斷 · 永久有效", en: "One-time · Never expires" },
    summary: {
      zh: "HK$3.50/點 · 自由混用（例：1 次改寫＋3 次預檢，或 8 次預檢）· 支援 AlipayHK／信用卡",
      en: "HK$3.50/cr · Mix & match (e.g. 1 rewrite + 3 checks, or 8 checks) · AlipayHK / Card",
    },
  },
  {
    id: "monthly_pro",
    billingMode: "subscription",
    priceHkd: 58,
    unitAmountCents: 5800,
    credits: 30,
    firstTopupBonus: 5,
    featured: false,
    name: { zh: "Pro 月費方案", en: "Pro Monthly" },
    badge: { zh: "每月 30 點 · 隨時取消", en: "30 cr/mo · Cancel anytime" },
    summary: {
      zh: "HK$1.93/點（首月送 5 點共 35 點）· 買兩次輕量包不如直接訂閱 · 支援信用卡／Apple Pay",
      en: "HK$1.93/cr (+5 first month = 35 cr) · Better than 2 Mini packs · Card / Apple Pay",
    },
  },
  {
    id: "semester_pass",
    billingMode: "payment",
    priceHkd: 128,
    unitAmountCents: 12800,
    credits: 70,
    firstTopupBonus: 5,
    featured: true,
    name: { zh: "70 點學期大包", en: "Semester · 70 Credits" },
    badge: { zh: "最抵主推 · 永久有效", en: "Best Value · Never expires" },
    summary: {
      zh: "HK$1.83/點（首購送 5 點共 75 點）· 最多 14 次改寫，跨學期不過期 · 支援 AlipayHK／信用卡",
      en: "HK$1.83/cr (+5 first time = 75 cr) · Up to 14 rewrites, never expires · AlipayHK / Card",
    },
  },
] as const;

const LEGACY_PACK_ALIASES: Record<string, CreditPackId> = {
  duo_pack: "monthly_pro",
  final_pack: "semester_pass",
};

export function getCreditPack(id: string): CreditPack | null {
  const resolved = LEGACY_PACK_ALIASES[id] ?? id;
  return CREDIT_PACKS.find((p) => p.id === resolved) ?? null;
}

export function isBillingEnforced(): boolean {
  return process.env.BILLING_ENFORCED === "1";
}
