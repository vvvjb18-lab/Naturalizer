import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { GACHA_CREDIT, getCreditPack } from "@/lib/billing/packs";
import {
  creditWallet,
  fulfillStripeGachaTopup,
  fulfillStripeTopup,
} from "@/lib/billing/store";
import { getStripe, isStripeConfigured } from "@/lib/billing/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "stripe_not_configured" },
      { status: 503 }
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "webhook_secret_not_configured" },
      { status: 503 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "missing_signature" }, { status: 400 });
  }

  const rawBody = await request.text();
  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret
    );
  } catch {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === "paid") {
      const userId = session.metadata?.userId || session.client_reference_id;
      const packId = session.metadata?.packId;
      if (userId && packId) {
        try {
          if (packId === GACHA_CREDIT.id) {
            const quantity = Number(session.metadata?.quantity ?? 1);
            const bonusCredits = Number(session.metadata?.bonusCredits ?? 0);
            await fulfillStripeGachaTopup({
              userId,
              sessionId: session.id,
              quantity,
              bonusCredits,
            });
          } else {
            await fulfillStripeTopup({
              userId,
              packId,
              sessionId: session.id,
            });
          }
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "fulfillment_failed";
          return NextResponse.json({ error: message }, { status: 500 });
        }
      }
    }
  }

  // Monthly Pro subscription auto-renewal (billing_reason === "subscription_cycle")
  if (event.type === "invoice.paid") {
    const invoice = event.data.object as Stripe.Invoice & {
      subscription?: string | { id: string } | null;
      parent?: {
        subscription_details?: {
          subscription?: string | { id: string } | null;
        } | null;
      } | null;
    };
    const rawSub =
      invoice.parent?.subscription_details?.subscription ??
      invoice.subscription ??
      null;
    if (invoice.billing_reason === "subscription_cycle" && rawSub) {
      try {
        const subId = typeof rawSub === "string" ? rawSub : rawSub.id;
        const sub = await getStripe().subscriptions.retrieve(subId);
        const userId = sub.metadata?.userId;
        const packId = sub.metadata?.packId || "monthly_pro";
        const pack = getCreditPack(packId);
        if (userId && pack) {
          await creditWallet(
            userId,
            pack.credits,
            "stripe_topup",
            `stripe_inv:${invoice.id}`,
            `Monthly Pro renewal · ${pack.name.en} (+${pack.credits})`
          );
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "renewal_fulfillment_failed";
        return NextResponse.json({ error: message }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
