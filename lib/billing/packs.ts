/**
 * Single source of truth for Flat Per-Action Tokenomics & Stripe HKD Packs.
 *
 * Designed from behavioral-economics principles (eliminating the Taxi-Meter
 * Effect of per-word metering while keeping Stripe HK fee overhead < 10%):
 * - 1 credit = 1 full-document Turnitin AI pre-screen + sentence highlight report
 * - 5 credits = 1 full-essay automated rewrite (flat rate, with unmet-target
 *   automatic credit refund guarantee)
 */

export type CreditPackId = "single_pack" | "duo_pack" | "final_pack";

export interface CreditPack {
  id: CreditPackId;
  /** HKD integer price (e.g. 38, 68, 128). */
  priceHkd: number;
  /** Stripe unit_amount in HK cents. */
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
  signupBonus: 1,
  eduHkBonus: 2,
  referralBonusEach: 3,
  detectorCost: 1,
  rewriterCost: 5,
  rewriterPartialRefund: 2,
  rewriterAlreadySafeRefund: 4,
  rewriterFullRefund: 5,
} as const;

export const CREDIT_PACKS: readonly CreditPack[] = [
  {
    id: "single_pack",
    priceHkd: 38,
    unitAmountCents: 3800,
    credits: 7,
    firstTopupBonus: 0,
    featured: false,
    name: { zh: "單篇救急包", en: "Single Essay Pack" },
    badge: { zh: "比坊間單次更平", en: "Starter" },
    summary: {
      zh: "7 點 · 可查 7 次逐句高亮預檢，或 1 篇全自動改寫 (5 點)＋2 次複檢",
      en: "7 credits · 7 highlighted AI checks, or 1 full rewrite (5) + 2 checks",
    },
  },
  {
    id: "duo_pack",
    priceHkd: 68,
    unitAmountCents: 6800,
    credits: 15,
    firstTopupBonus: 2,
    featured: true,
    name: { zh: "雙篇無憂包", en: "Two-Essay Pass" },
    badge: { zh: "最抵推薦 · 首充送 2 點", en: "Best Value · +2 First Top-up" },
    summary: {
      zh: "15 點（首充共 17 點）· 夠處理 2–3 篇論文＋多次反覆預檢",
      en: "15 credits (17 first time) · covers 2–3 essays + repeated checks",
    },
  },
  {
    id: "final_pack",
    priceHkd: 128,
    unitAmountCents: 12800,
    credits: 32,
    firstTopupBonus: 3,
    featured: false,
    name: { zh: "期末衝刺包", en: "Final-Week / Group Pack" },
    badge: { zh: "碩士 / 3 人夾單", en: "Master's / Group Buy" },
    summary: {
      zh: "32 點（首充共 35 點）· 適合 FYP、碩士論文或 2–3 位同學夾單",
      en: "32 credits (35 first time) · ideal for FYP, Master's, or group sharing",
    },
  },
] as const;

export function getCreditPack(id: string): CreditPack | null {
  return CREDIT_PACKS.find((p) => p.id === id) ?? null;
}

export function isBillingEnforced(): boolean {
  return process.env.BILLING_ENFORCED === "1";
}
