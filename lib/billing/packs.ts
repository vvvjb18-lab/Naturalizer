/**
 * Single source of truth for Naturalizer Academic-Cycle Hybrid Pricing (HKD):
 *
 * Designed for sustainable recurring revenue & HK payment rails:
 * - Emergency Pack (HK$48 one-time, 10 credits): high-margin entry anchor (AlipayHK / Card)
 * - Monthly Pro (HK$78/mo auto-renew, 30 credits/mo): recurring MRR (Card / Apple Pay)
 * - Semester Pass (HK$188 one-time 120-day pass, 90 credits): Hero tier matching HK Term 1/2
 *   and 100% compatible with AlipayHK one-time checkout
 *
 * Zero automatic wallet-credit refunds on completed rewrites:
 * - System crash / error -> full 5-credit refund
 * - Draft already safe (no edits needed) -> 4-credit refund (net 1-credit pre-screen)
 * - Completed rewrite misses <20% -> 0 wallet refund; user gets 1 Free Same-Job Deep Re-Tune
 */

export type CreditPackId =
  | "single_pack"
  | "monthly_pro"
  | "semester_pass"
  | "duo_pack"
  | "final_pack";

export interface CreditPack {
  id: CreditPackId;
  /** "payment" for one-time packs/passes; "subscription" for monthly recurring. */
  billingMode: "payment" | "subscription";
  /** HKD integer price (e.g. 48, 78, 188). */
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

export const CREDIT_RULES = {
  signupBonus: 1,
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
    priceHkd: 48,
    unitAmountCents: 4800,
    credits: 10,
    firstTopupBonus: 0,
    featured: false,
    name: { zh: "單篇應急包", en: "Emergency Pack" },
    badge: { zh: "一次買斷 · 180 日有效", en: "One-time · 180 days" },
    summary: {
      zh: "10 點（HK$4.8/點）· 夠 1 篇全自動改寫＋5 次逐句高亮預檢 · 支援 AlipayHK／信用卡",
      en: "10 credits (HK$4.8/cr) · 1 full rewrite + 5 highlighted checks · AlipayHK / Card",
    },
  },
  {
    id: "monthly_pro",
    billingMode: "subscription",
    priceHkd: 78,
    unitAmountCents: 7800,
    credits: 30,
    firstTopupBonus: 5,
    featured: false,
    name: { zh: "月費 Pro 方案", en: "Monthly Pro" },
    badge: { zh: "每月自動入帳 · 隨時取消", en: "Auto-renew · Cancel anytime" },
    summary: {
      zh: "每月 30 點（首月送 5 點共 35 點 · HK$2.6/點）· 適合每月多篇功課 · 支援信用卡／Apple Pay",
      en: "30 credits/mo (+5 first month · HK$2.6/cr) · Ideal for regular coursework · Card / Apple Pay",
    },
  },
  {
    id: "semester_pass",
    billingMode: "payment",
    priceHkd: 188,
    unitAmountCents: 18800,
    credits: 90,
    firstTopupBonus: 10,
    featured: true,
    name: { zh: "學期通行證", en: "Semester Pass" },
    badge: { zh: "最抵主推 · 折合 HK$47/月", en: "Best Value · HK$47/mo eff." },
    summary: {
      zh: "90 點（首購共 100 點 · HK$1.88/點）· 覆蓋整學期論文＋FYP · 支援 AlipayHK／信用卡",
      en: "90 credits (100 first time · HK$1.88/cr) · Covers full term + FYP · AlipayHK / Card",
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
