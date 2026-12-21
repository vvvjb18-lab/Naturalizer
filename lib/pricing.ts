/**
 * Processing tiers (the public pricing model):
 * - Express: 60 minutes, +HK$30 (fastest return, single pass).
 * - Balanced: 90 minutes, +HK$0 (restructuring plus itemised repair).
 * - Quality: 180 minutes, +HK$60 (multiple rounds, deepest treatment).
 *
 * Non-academic drafts are always handled on the Express tier; that rule
 * lives in the form, not here.
 */
export const GEAR_TIERS = ["quick", "balanced", "quality"] as const;

export type GearTier = (typeof GEAR_TIERS)[number];

/**
 * Legacy rush tiers. The stored-order flow (git tag `order-flow-v1`) and the
 * Supabase schema still persist `rush`; kept so the dormant backend and any
 * existing records keep rendering. New public intake uses gears only.
 */
export const RUSH_TIERS = ["standard", "priority", "urgent"] as const;

export type RushTier = (typeof RUSH_TIERS)[number];

export const PRICING = {
  basePrice: 85,
  includedWords: 600,
  tiers: [
    { upTo: 1200, rate: 0.08 },
    { upTo: 1800, rate: 0.07 },
    { upTo: null, rate: 0.06 },
  ],
  gears: {
    quick: { minutes: 60, fee: 30 },
    balanced: { minutes: 90, fee: 0 },
    quality: { minutes: 180, fee: 60 },
  },
  rush: {
    standard: { minutes: 90, fee: 0 },
    priority: { minutes: 60, fee: 30 },
    urgent: { minutes: 30, fee: 60 },
  },
  urgentMaxWords: 600,
} as const;

export interface GearQuote {
  words: number;
  baseAmount: number;
  gear: GearTier;
  gearMinutes: number;
  gearFee: number;
  amount: number;
}

export interface Quote {
  words: number;
  baseAmount: number;
  rush: RushTier;
  rushMinutes: number;
  rushFee: number;
  rushEligible: boolean;
  amount: number;
}

export function isGearTier(value: unknown): value is GearTier {
  return (
    typeof value === "string" &&
    (GEAR_TIERS as readonly string[]).includes(value)
  );
}

export function isRushTier(value: unknown): value is RushTier {
  return (
    typeof value === "string" &&
    (RUSH_TIERS as readonly string[]).includes(value)
  );
}

function roundCurrency(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculateBaseAmount(words: number) {
  if (words < 1) return 0;
  if (words <= PRICING.includedWords) return PRICING.basePrice;

  let amount: number = PRICING.basePrice;
  let previousLimit: number = PRICING.includedWords;

  for (const tier of PRICING.tiers) {
    const upperLimit = tier.upTo ?? words;
    const segmentWords = Math.min(words, upperLimit) - previousLimit;

    if (segmentWords > 0) {
      amount += segmentWords * tier.rate;
    }

    if (words <= upperLimit) break;
    previousLimit = upperLimit;
  }

  return roundCurrency(amount);
}

export function calculateGearQuote(
  words: number,
  gear: GearTier = "balanced"
): GearQuote {
  const safeWords = Number.isFinite(words) ? Math.max(0, Math.floor(words)) : 0;
  const baseAmount = calculateBaseAmount(safeWords);
  const gearConfig = PRICING.gears[gear];

  return {
    words: safeWords,
    baseAmount,
    gear,
    gearMinutes: gearConfig.minutes,
    gearFee: gearConfig.fee,
    amount: roundCurrency(baseAmount + gearConfig.fee),
  };
}

export function calculateQuote(
  words: number,
  rush: RushTier = "standard"
): Quote {
  const safeWords = Number.isFinite(words) ? Math.max(0, Math.floor(words)) : 0;
  const baseAmount = calculateBaseAmount(safeWords);
  const rushConfig = PRICING.rush[rush];
  const rushEligible =
    safeWords > 0 && (rush !== "urgent" || safeWords <= PRICING.urgentMaxWords);
  const rushFee = rushEligible ? rushConfig.fee : 0;

  return {
    words: safeWords,
    baseAmount,
    rush,
    rushMinutes: rushConfig.minutes,
    rushFee,
    rushEligible,
    amount: roundCurrency(baseAmount + rushFee),
  };
}

export function formatHKD(amount: number, locale: "zh" | "en") {
  return new Intl.NumberFormat(locale === "zh" ? "zh-HK" : "en-HK", {
    style: "currency",
    currency: "HKD",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}


/* -------------------------------------------------------------------------
 * Automated services pricing (current).
 *
 * The rewriter and the Turnitin-probability checker are fully automated, so
 * the price follows compute time rather than editor time. Everything on the
 * public site reads from this block; change a number here and the pricing
 * table, calculator, and FAQ examples all follow.
 *
 * The site is in temporary test mode: nothing is charged yet. These are the
 * planned launch prices.
 * ---------------------------------------------------------------------- */
export const REWRITE_PRICING = {
  /** Flat base covering the first `includedWords` words. */
  basePrice: 12,
  includedWords: 800,
  /** Flat rate on words above `includedWords`: HK$0.01/word (HK$1 per 100 words). */
  tiers: [{ upTo: null as number | null, rate: 0.01 }],
  /** Hard cap per document while the service runs on a single local GPU. */
  testMaxWords: 1200,
  /** Standalone single AI check (or HK$9 for 5 checks = HK$1.8/check). */
  detectorPrice: 2,
  detectorMaxWords: 2000,
} as const;

export type PricingPlanId = "single_pack" | "monthly_pro" | "semester_pass";

export interface PricingPlanMeta {
  id: PricingPlanId;
  billingMode: "payment" | "subscription";
  price: number;
  credits: number;
  firstTopupBonus: number;
  featured: boolean;
  href: "/billing";
}

/**
 * Academic-Cycle Hybrid Pricing (HK$48 / HK$78/mo / HK$188 Semester Pass):
 * - 1 credit = 1 full highlighted Turnitin AI pre-screen
 * - 5 credits = 1 full-essay automated rewrite (with 1 free same-job deep re-tune)
 */
export const PRICING_PLANS: readonly PricingPlanMeta[] = [
  {
    id: "single_pack",
    billingMode: "payment",
    price: 48,
    credits: 10,
    firstTopupBonus: 0,
    featured: false,
    href: "/billing",
  },
  {
    id: "monthly_pro",
    billingMode: "subscription",
    price: 78,
    credits: 30,
    firstTopupBonus: 5,
    featured: false,
    href: "/billing",
  },
  {
    id: "semester_pass",
    billingMode: "payment",
    price: 188,
    credits: 90,
    firstTopupBonus: 10,
    featured: true,
    href: "/billing",
  },
] as const;

export interface RewriteQuote {
  words: number;
  amount: number;
  /** True when the word count is above the temporary test limit. */
  overTestLimit: boolean;
}

export function calculateRewriteQuote(words: number): RewriteQuote {
  const safeWords = Number.isFinite(words) ? Math.max(0, Math.floor(words)) : 0;
  const { basePrice, includedWords, tiers, testMaxWords } = REWRITE_PRICING;

  let amount = 0;
  if (safeWords > 0) {
    amount = basePrice;
    let previousLimit: number = includedWords;
    for (const tier of tiers) {
      const upperLimit = tier.upTo ?? safeWords;
      const segmentWords = Math.min(safeWords, upperLimit) - previousLimit;
      if (segmentWords > 0) amount += segmentWords * tier.rate;
      if (safeWords <= upperLimit) break;
      previousLimit = upperLimit;
    }
  }

  return {
    words: safeWords,
    amount: roundCurrency(amount),
    overTestLimit: safeWords > testMaxWords,
  };
}
