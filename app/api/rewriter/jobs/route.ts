import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import { CREDIT_RULES, isBillingEnforced } from "@/lib/billing/packs";
import { getCurrentUser } from "@/lib/billing/session";
import { creditWallet, debitWallet, recordUserJob } from "@/lib/billing/store";
import { detectorApiConfig, detectorFetch } from "@/lib/detector-server";
import { REWRITER_MAX_BYTES } from "@/lib/rewriter";
import { buildOwnedJobsCookie } from "@/lib/security/job-ownership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * Creates an asynchronous rewrite job with flat per-essay credit billing
 * (5 credits flat; no surprise per-word extra charges) and automatic full
 * refund if the upstream engine rejects or fails.
 */
export async function POST(request: Request) {
  if (!detectorApiConfig()) {
    return NextResponse.json(
      { error: "detector_not_configured" },
      { status: 503 }
    );
  }

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > REWRITER_MAX_BYTES + 4096) {
    return NextResponse.json({ error: "file_too_large" }, { status: 413 });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
    return NextResponse.json({ error: "unsupported_file" }, { status: 400 });
  }

  const body = await request.arrayBuffer();
  if (body.byteLength === 0) {
    return NextResponse.json({ error: "unsupported_file" }, { status: 400 });
  }
  if (body.byteLength > REWRITER_MAX_BYTES + 4096) {
    return NextResponse.json({ error: "file_too_large" }, { status: 413 });
  }

  const enforced = isBillingEnforced();
  let chargedUserId: string | null = null;
  let chargeRef: string | null = null;

  if (enforced) {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "auth_required" }, { status: 401 });
    }
    chargeRef = `rw:${randomUUID()}`;
    const debit = await debitWallet(
      user.id,
      CREDIT_RULES.rewriterCost,
      "rewriter_use",
      chargeRef,
      "Automated academic rewrite (flat 5 credits)"
    );
    if (!debit.ok) {
      return NextResponse.json(
        {
          error: "insufficient_credits",
          required: CREDIT_RULES.rewriterCost,
          balance: debit.balance,
        },
        { status: 402 }
      );
    }
    chargedUserId = user.id;
  }

  const upstream = await detectorFetch("/rewrite/jobs", {
    method: "POST",
    headers: { "content-type": contentType },
    body,
  });

  const text = await upstream.text();

  if (!upstream.ok && chargedUserId && chargeRef) {
    await creditWallet(
      chargedUserId,
      CREDIT_RULES.rewriterCost,
      "refund",
      `refund:${chargeRef}`,
      "Rewriter upstream error refund"
    ).catch(() => {});
  }

  const res = new NextResponse(text, {
    status: upstream.status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

  if (upstream.ok && chargedUserId) {
    try {
      const parsed = JSON.parse(text) as { job_id?: string };
      if (parsed.job_id) {
        const ownedCookie = buildOwnedJobsCookie(chargedUserId, parsed.job_id);
        if (ownedCookie) res.cookies.set(ownedCookie);
        recordUserJob({
          userId: chargedUserId,
          jobId: parsed.job_id,
          kind: "rewriter",
          title: "Automated academic rewrite",
        }).catch(() => {});
      }
    } catch {
      // ignore
    }
  }

  return res;
}
