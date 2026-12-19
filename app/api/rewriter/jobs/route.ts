import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import {
  CREDIT_RULES,
  isBillingEnforced,
  rewriterCreditCost,
} from "@/lib/billing/packs";
import { getCurrentUser } from "@/lib/billing/session";
import { creditWallet, debitWallet } from "@/lib/billing/store";
import { detectorApiConfig, detectorFetch } from "@/lib/detector-server";
import { REWRITER_MAX_BYTES } from "@/lib/rewriter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * Creates an asynchronous rewrite job. Like the detector, no model runs on
 * Vercel: this only forwards the multipart upload to the self-hosted service
 * and returns its job id, which the browser then polls.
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
  let baseChargeRef: string | null = null;

  if (enforced) {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "auth_required" }, { status: 401 });
    }
    baseChargeRef = `rw:${randomUUID()}`;
    const debit = await debitWallet(
      user.id,
      CREDIT_RULES.rewriterMinCredits,
      "rewriter_use",
      baseChargeRef,
      "Automated rewrite base reserve"
    );
    if (!debit.ok) {
      return NextResponse.json(
        {
          error: "insufficient_credits",
          required: CREDIT_RULES.rewriterMinCredits,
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

  if (chargedUserId && baseChargeRef) {
    if (!upstream.ok) {
      await creditWallet(
        chargedUserId,
        CREDIT_RULES.rewriterMinCredits,
        "refund",
        `refund:${baseChargeRef}`,
        "Rewriter upstream error refund"
      ).catch(() => {});
    } else {
      try {
        const parsed = JSON.parse(text) as { words?: number; job_id?: string };
        const totalCost = rewriterCreditCost(Number(parsed.words ?? 0));
        const extra = totalCost - CREDIT_RULES.rewriterMinCredits;
        if (extra > 0) {
          await debitWallet(
            chargedUserId,
            extra,
            "rewriter_use",
            `${baseChargeRef}:extra`,
            `Rewriter extra words (${parsed.words ?? 0}w)`
          );
        }
      } catch {
        // Keep base charge if response JSON cannot be parsed
      }
    }
  }

  return new Response(text, {
    status: upstream.status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
