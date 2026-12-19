import { NextResponse } from "next/server";

import { CREDIT_PACKS, CREDIT_RULES, isBillingEnforced } from "@/lib/billing/packs";
import { getCurrentUser } from "@/lib/billing/session";
import { getUserProfile, isBillingStoreConfigured } from "@/lib/billing/store";
import { isStripeConfigured } from "@/lib/billing/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = getCurrentUser();
  let user = null;

  if (session && isBillingStoreConfigured()) {
    try {
      user = await getUserProfile(session.id);
    } catch {
      user = null;
    }
  }

  return NextResponse.json(
    {
      user,
      billingEnforced: isBillingEnforced(),
      stripeEnabled: isStripeConfigured(),
      storeEnabled: isBillingStoreConfigured(),
      rules: CREDIT_RULES,
      packs: CREDIT_PACKS,
    },
    { headers: { "cache-control": "no-store" } }
  );
}
