import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { GACHA_CREDIT, getCreditPack } from "@/lib/billing/packs";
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

function rollGachaBonus(qty: number): number {
  if (qty >= GACHA_CREDIT.guaranteedBonusQty) {
    // Guaranteed +1 golden capsule at 5+ credits; 15% chance for +2 super golden capsule
    return randomInt(100) < 15 ? 2 : 1;
  }
  if (qty >= GACHA_CREDIT.surpriseMinQty) {
    // 30% surprise chance for +1 lucky capsule on 2–4 credits
    return randomInt(100) < 30 ? 1 : 0;
  }
  return 0;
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
    quantity?: number;
  } | null;

  const origin = resolveOrigin(request);
  const stripe = getStripe();

  // Stackable HK$5 single-credit Gacha checkout
  if (body?.packId === GACHA_CREDIT.id) {
    const rawQty = Number(body.quantity ?? 1);
    const qty = Number.isFinite(rawQty)
      ? Math.max(
          GACHA_CREDIT.minQty,
          Math.min(GACHA_CREDIT.maxQty, Math.floor(rawQty))
        )
      : 1;
    const bonus = rollGachaBonus(qty);

    const gachaParams: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      customer_email: user.email,
      client_reference_id: user.id,
      line_items: [
        {
          quantity: qty,
          price_data: {
            currency: "hkd",
            unit_amount: GACHA_CREDIT.unitAmountCents,
            product_data: {
              name: `Naturalizer · 單點扭蛋儲值 (${qty} Credits)`,
              description: `HK$${GACHA_CREDIT.unitPriceHkd} / 點 · 自由疊加次數 · 永久有效`,
            },
          },
        },
      ],
      metadata: {
        userId: user.id,
        packId: GACHA_CREDIT.id,
        quantity: String(qty),
        bonusCredits: String(bonus),
      },
      success_url: `${origin}/billing?status=success&gacha=1&qty=${qty}&bonus=${bonus}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/billing?status=cancelled`,
    };

    try {
      const session = await stripe.checkout.sessions.create({
        ...gachaParams,
        payment_method_options: {
          wechat_pay: { client: "web" },
        },
      });
      return NextResponse.json({ url: session.url, sessionId: session.id });
    } catch {
      try {
        const session = await stripe.checkout.sessions.create(gachaParams);
        return NextResponse.json({ url: session.url, sessionId: session.id });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "stripe_checkout_failed";
        return NextResponse.json({ error: message }, { status: 500 });
      }
    }
  }

  const pack = body?.packId ? getCreditPack(body.packId) : null;
  if (!pack) {
    return NextResponse.json({ error: "invalid_pack" }, { status: 400 });
  }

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
