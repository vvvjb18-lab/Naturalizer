import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import { CREDIT_RULES, isBillingEnforced } from "@/lib/billing/packs";
import { getCurrentUser } from "@/lib/billing/session";
import {
  consumeFreeTeaserCheck,
  creditWallet,
  debitWallet,
  recordUserJob,
  refundFreeTeaserCheck,
} from "@/lib/billing/store";
import {
  detectorApiConfig,
  detectorFetch,
  forwardJsonHeaders,
} from "@/lib/detector-server";
import { DETECTOR_MAX_BYTES } from "@/lib/detector";
import { buildOwnedJobsCookie } from "@/lib/security/job-ownership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * Creates an asynchronous detector job. The heavy model never runs on
 * Vercel: this route only forwards a small request to the self-hosted
 * inference API and returns its job id. The browser polls the companion
 * GET route, so no Vercel function has to stay alive for 25-100 seconds.
 */
export async function POST(request: Request) {
  if (!detectorApiConfig()) {
    return NextResponse.json(
      { error: "detector_not_configured" },
      { status: 503 }
    );
  }

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > DETECTOR_MAX_BYTES) {
    return NextResponse.json({ error: "file_too_large" }, { status: 413 });
  }

  const body = await request.arrayBuffer();
  if (body.byteLength === 0) {
    return NextResponse.json({ error: "empty_text" }, { status: 400 });
  }
  if (body.byteLength > DETECTOR_MAX_BYTES) {
    return NextResponse.json({ error: "file_too_large" }, { status: 413 });
  }

  const headers = new Headers();
  const contentType =
    request.headers.get("content-type") || "application/octet-stream";
  headers.set("content-type", contentType);

  const filename = request.headers.get("x-filename");
  if (filename) headers.set("x-filename", filename);

  const enforced = isBillingEnforced();
  let chargedUserId: string | null = null;
  let chargeRef: string | null = null;
  let usedTeaser = false;

  if (enforced) {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "auth_required" }, { status: 401 });
    }
    chargeRef = `det:${randomUUID()}`;
    const debit = await debitWallet(
      user.id,
      CREDIT_RULES.detectorCost,
      "detector_use",
      chargeRef,
      "AI probability pre-screen"
    );
    if (!debit.ok) {
      const teaser = await consumeFreeTeaserCheck(user.id);
      if (!teaser.ok) {
        return NextResponse.json(
          {
            error: "insufficient_credits",
            required: CREDIT_RULES.detectorCost,
            balance: debit.balance,
          },
          { status: 402 }
        );
      }
      usedTeaser = true;
      chargeRef = null;
    }
    chargedUserId = user.id;
  }

  const upstream = await detectorFetch("/jobs", {
    method: "POST",
    headers,
    body,
  });

  const text = await upstream.text();

  if (!upstream.ok && chargedUserId) {
    if (usedTeaser) {
      await refundFreeTeaserCheck(chargedUserId).catch(() => {});
    } else if (chargeRef) {
      await creditWallet(
        chargedUserId,
        CREDIT_RULES.detectorCost,
        "refund",
        `refund:${chargeRef}`,
        "Detector upstream error refund"
      ).catch(() => {});
    }
  }

  const res = new NextResponse(text, {
    status: upstream.status,
    headers: forwardJsonHeaders(upstream),
  });

  if (upstream.ok && chargedUserId) {
    try {
      const parsed = JSON.parse(text) as { job_id?: string };
      if (parsed.job_id) {
        const ownedCookie = buildOwnedJobsCookie(chargedUserId, parsed.job_id);
        if (ownedCookie) res.cookies.set(ownedCookie);
        const rawTitle = filename
          ? decodeURIComponent(filename)
          : "Pasted academic text";
        recordUserJob({
          userId: chargedUserId,
          jobId: parsed.job_id,
          kind: "detector",
          title: rawTitle,
        }).catch(() => {});
        if (usedTeaser) {
          res.cookies.set({
            name: "nat_teaser_job",
            value: parsed.job_id,
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 3600,
          });
        }
      }
    } catch {
      // ignore
    }
  }

  return res;
}
