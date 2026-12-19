/**
 * Single source of truth for the Credits Wallet & Stripe HKD Top-up Packs.
 *
 * Conversion:
 * - 1 credit = 1 AI probability pre-screen (/detector)
 * - 1 credit = 100 words of automated rewriting (/rewriter), min 8 credits (800w)
 */

export type CreditPackId = "check_pack" | "single_rewrite" | "semester_pass";

export interface CreditPack {
  id: CreditPackId;
  /** HKD integer price (e.g. 9, 19, 29). */
  priceHkd: number;
  /** Stripe unit_amount in HK cents (e.g. 900, 1900, 2900). */
  unitAmountCents: number;
  /** Base credits granted on purchase. */
  credits: number;
  /** Extra bonus credits on a user's very first purchase of this pack. */
  firstTopupBonus: number;
  featured: boolean;
  name: { zh: string; en: string };
  badge: { zh: string; en: string };
  summary: { zh: string; en: string };
}

export const CREDIT_RULES = {
  signupBonus: 2,
  eduHkBonus: 5,
  referralBonusEach: 10,
  detectorCost: 1,
  rewriterMinCredits: 8,
  rewriterWordsPerCredit: 100,
} as const;

export const CREDIT_PACKS: readonly CreditPack[] = [
  {
    id: "check_pack",
    priceHkd: 9,
    unitAmountCents: 900,
    credits: 10,
    firstTopupBonus: 0,
    featured: false,
    name: { zh: "快檢包", en: "Quick Check Pack" },
    badge: { zh: "交稿前必備", en: "Pre-Submit" },
    summary: {
      zh: "10 點 · 可測 10 次預檢，或 1 篇 800 字改寫＋2 次預檢",
      en: "10 credits · 10 AI checks, or one 800w rewrite + 2 checks",
    },
  },
  {
    id: "single_rewrite",
    priceHkd: 19,
    unitAmountCents: 1900,
    credits: 20,
    firstTopupBonus: 0,
    featured: false,
    name: { zh: "單篇改寫", en: "Single Essay" },
    badge: { zh: "", en: "" },
    summary: {
      zh: "20 點 · 夠改 1 篇 1,500 字論文＋5 次預檢",
      en: "20 credits · one 1,500w essay rewrite + 5 checks",
    },
  },
  {
    id: "semester_pass",
    priceHkd: 29,
    unitAmountCents: 2900,
    credits: 55,
    firstTopupBonus: 5,
    featured: true,
    name: { zh: "學期通關包", en: "Semester Pass" },
    badge: { zh: "最抵推薦 · 首充送 5 點", en: "Best Value · +5 First Top-up" },
    summary: {
      zh: "55 點（首充共 60 點）· 夠改 3 篇 1,500 字論文＋10 次預檢",
      en: "55 credits (60 on first top-up) · ~3 essays + 10 checks",
    },
  },
] as const;

export function getCreditPack(id: string): CreditPack | null {
  return CREDIT_PACKS.find((p) => p.id === id) ?? null;
}

export function rewriterCreditCost(words: number): number {
  const safe = Number.isFinite(words) ? Math.max(0, Math.floor(words)) : 0;
  return Math.max(
    CREDIT_RULES.rewriterMinCredits,
    Math.ceil(safe / CREDIT_RULES.rewriterWordsPerCredit)
  );
}

export function isBillingEnforced(): boolean {
  return process.env.BILLING_ENFORCED === "1";
}
