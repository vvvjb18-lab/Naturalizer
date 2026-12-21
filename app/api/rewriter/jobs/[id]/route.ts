import { NextResponse } from "next/server";

import { CREDIT_RULES, isBillingEnforced } from "@/lib/billing/packs";
import { getCurrentUser } from "@/lib/billing/session";
import { creditWallet, updateUserJob } from "@/lib/billing/store";
import { detectorFetch, forwardJsonHeaders } from "@/lib/detector-server";
import type { RewriterJob } from "@/lib/rewriter";
import { userOwnsJob } from "@/lib/security/job-ownership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const JOB_ID = /^[A-Za-z0-9_-]{8,80}$/;

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  if (!JOB_ID.test(params.id)) {
    return NextResponse.json({ error: "job_not_found" }, { status: 404 });
  }

  const enforced = isBillingEnforced();
  const user = enforced ? getCurrentUser() : null;
  if (enforced) {
    if (!user) {
      return NextResponse.json({ error: "auth_required" }, { status: 401 });
    }
    if (!userOwnsJob(user.id, params.id)) {
      return NextResponse.json({ error: "job_not_found" }, { status: 404 });
    }
  }

  const upstream = await detectorFetch(
    `/rewrite/jobs/${encodeURIComponent(params.id)}`,
    { method: "GET" }
  );

  const rawText = await upstream.text();
  if (!upstream.ok || !enforced) {
    return new Response(rawText, {
      status: upstream.status,
      headers: forwardJsonHeaders(upstream),
    });
  }

  try {
    const payload = JSON.parse(rawText) as RewriterJob & {
      guarantee_refund?: number;
    };

    if (user && payload.status === "error") {
      updateUserJob({
        userId: user.id,
        jobId: params.id,
        status: "error",
      }).catch(() => {});
      await creditWallet(
        user.id,
        CREDIT_RULES.rewriterFullRefund,
        "refund",
        `rw_err_refund:${params.id}`,
        "Rewriter execution error auto-refund"
      ).catch(() => {});
      payload.guarantee_refund = CREDIT_RULES.rewriterFullRefund;
      return NextResponse.json(payload, {
        headers: { "cache-control": "no-store" },
      });
    }

    if (user && payload.status === "done" && payload.result) {
      updateUserJob({
        userId: user.id,
        jobId: params.id,
        status: "done",
        scoreLt20: payload.result.after?.p_turnitin_lt20 ?? null,
      }).catch(() => {});
    }

    if (
      user &&
      payload.status === "done" &&
      payload.result &&
      payload.result.selection === "already_turnitin_safe"
    ) {
      await creditWallet(
        user.id,
        CREDIT_RULES.rewriterAlreadySafeRefund,
        "refund",
        `rw_already_safe:${params.id}`,
        "Draft already inside safe margin (charged 1-credit pre-screen only)"
      ).catch(() => {});

      payload.guarantee_refund = CREDIT_RULES.rewriterAlreadySafeRefund;
      return NextResponse.json(payload, {
        headers: { "cache-control": "no-store" },
      });
    }

    if (
      user &&
      payload.status === "done" &&
      payload.result &&
      payload.result.selection !== "already_turnitin_safe" &&
      !payload.result.after.triage_pass
    ) {
      const beforeLt20 = Number(payload.result.before?.p_turnitin_lt20 ?? 0);
      const afterLt20 = Number(payload.result.after.p_turnitin_lt20 ?? 0);
      const beforeTail = Number(payload.result.before?.raw_p90 ?? 100);
      const afterTail = Number(payload.result.after.raw_p90 ?? 100);
      // Prevent free-riding when a usable, materially improved DOCX is delivered:
      // full 5-credit refund applies ONLY if the engine failed to lower risk at all;
      // otherwise refund 2 credits (net 3 credits) as fair unmet-target protection.
      const meaningfulImprovement =
        afterLt20 >= beforeLt20 + 0.05 || afterTail <= beforeTail - 8;
      const refundAmount = meaningfulImprovement
        ? CREDIT_RULES.rewriterPartialRefund
        : CREDIT_RULES.rewriterFullRefund;

      await creditWallet(
        user.id,
        refundAmount,
        "refund",
        `rw_guarantee:${params.id}`,
        refundAmount === CREDIT_RULES.rewriterFullRefund
          ? "No material risk reduction — full credit protection refund"
          : "Meaningful risk reduction but unmet <20% target — partial credit protection refund"
      ).catch(() => {});

      payload.guarantee_refund = refundAmount;
      return NextResponse.json(payload, {
        headers: { "cache-control": "no-store" },
      });
    }
  } catch {
    // Fall back to raw upstream response if JSON parsing fails
  }

  return new Response(rawText, {
    status: upstream.status,
    headers: forwardJsonHeaders(upstream),
  });
}
