import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/billing/session";
import {
  isBillingStoreConfigured,
  redeemPromoCode,
} from "@/lib/billing/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "auth_required" }, { status: 401 });
  }

  if (!isBillingStoreConfigured()) {
    return NextResponse.json(
      { error: "billing_not_configured" },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    code?: string;
  } | null;

  if (!body?.code?.trim()) {
    return NextResponse.json({ error: "invalid_code" }, { status: 400 });
  }

  try {
    const result = await redeemPromoCode({
      userId: user.id,
      code: body.code,
    });
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "redeem_failed";
    const status = [
      "invalid_code",
      "code_not_found",
      "code_expired",
      "code_exhausted",
      "code_already_used",
    ].includes(msg)
      ? 400
      : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}
