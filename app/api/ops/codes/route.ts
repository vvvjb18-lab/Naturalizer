import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/admin/session";
import {
  createRedeemCode,
  isBillingStoreConfigured,
} from "@/lib/billing/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Admin-only endpoint to mint single-use or multi-use credit redeem codes
 * (e.g. for FPS / PayMe / Carousell buyers or promotional giveaways).
 */
export async function POST(request: Request) {
  const admin = getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  if (!isBillingStoreConfigured()) {
    return NextResponse.json(
      { error: "billing_not_configured" },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    credits?: number;
    maxUses?: number;
    note?: string;
  } | null;

  const credits = Number(body?.credits ?? 0);
  if (!Number.isFinite(credits) || credits < 1) {
    return NextResponse.json({ error: "invalid_credits" }, { status: 400 });
  }

  try {
    const created = await createRedeemCode({
      credits,
      maxUses: Number(body?.maxUses ?? 1),
      note: body?.note ?? "",
      createdBy: admin.name,
    });
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "create_failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
