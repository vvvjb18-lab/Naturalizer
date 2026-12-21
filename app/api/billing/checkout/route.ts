import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { getCreditPack } from "@/lib/billing/packs";
import { getCurrentUser } from "@/lib/billing/session";
import { getStripe, isStripeConfigured } from "@/lib/billing/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function resolveOrigin(request: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");
  const proto = request.headers.get("x-forwarded-proto") || "https";
  const host =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "naturalizerplatform.vercel.app";
  return `${proto}://${host}`;
}

export async function POST(request: Request) {
  const user = getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "auth_required" }, { status: 401 });
  }

  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "stripe_not_configured" },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    packId?: string;
  } | null;

  const pack = body?.packId ? getCreditPack(body.packId) : null;
  if (!pack) {
    return NextResponse.json({ error: "invalid_pack" }, { status: 400 });
  }

  const origin = resolveOrigin(request);
  const stripe = getStripe();
  const isSub = pack.billingMode === "subscription";

  const baseParams: Stripe.Checkout.SessionCreateParams = {
    mode: isSub ? "subscription" : "payment",
    customer_email: user.email,
    client_reference_id: user.id,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "hkd",
          unit_amount: pack.unitAmountCents,
          ...(isSub ? { recurring: { interval: "month" } } : {}),
          product_data: {
            name: `Naturalizer · ${pack.name.zh} (${pack.credits} Credits${isSub ? "/mo" : ""})`,
            description: pack.summary.zh,
          },
        },
      },
    ],
    metadata: {
      userId: user.id,
      packId: pack.id,
      credits: String(pack.credits),
    },
    ...(isSub
      ? {
          subscription_data: {
            metadata: {
              userId: user.id,
              packId: pack.id,
              credits: String(pack.credits),
            },
          },
        }
      : {}),
    success_url: `${origin}/billing?status=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/billing?status=cancelled`,
  };

  try {
    // One-time packs/passes enable AlipayHK + WeChat Pay + Cards/Apple Pay;
    // Monthly subscriptions use Card / Apple Pay / Google Pay (Stripe AlipayHK is one-time only).
    const session = await stripe.checkout.sessions.create(
      isSub
        ? baseParams
        : {
            ...baseParams,
            payment_method_options: {
              wechat_pay: { client: "web" },
            },
          }
    );

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch {
    try {
      const session = await stripe.checkout.sessions.create(baseParams);
      return NextResponse.json({ url: session.url, sessionId: session.id });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "stripe_checkout_failed";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }
}
