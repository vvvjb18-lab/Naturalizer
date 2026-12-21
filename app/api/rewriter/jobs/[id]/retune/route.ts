import { NextResponse } from "next/server";

import { isBillingEnforced } from "@/lib/billing/packs";
import { getCurrentUser } from "@/lib/billing/session";
import { recordUserJob } from "@/lib/billing/store";
import { detectorFetch, forwardJsonHeaders } from "@/lib/detector-server";
import {
  buildOwnedJobsCookie,
  userOwnsJob,
} from "@/lib/security/job-ownership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const JOB_ID = /^[A-Za-z0-9_-]{8,80}$/;

/**
 * Free 1-Click Deep Re-Tune strictly bound to the user's own completed job_id.
 * Zero wallet credits deducted or refunded; upstream enforces max 1 retune per job.
 */
export async function POST(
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
    `/rewrite/jobs/${encodeURIComponent(params.id)}/retune`,
    { method: "POST" }
  );

  const rawText = await upstream.text();
  if (upstream.ok && user) {
    try {
      const parsed = JSON.parse(rawText) as { job_id?: string };
      if (parsed.job_id) {
        recordUserJob({
          userId: user.id,
          jobId: parsed.job_id,
          kind: "rewriter",
          title: "Free Deep Re-Tune",
        }).catch(() => {});

        const response = new NextResponse(rawText, {
          status: upstream.status,
          headers: forwardJsonHeaders(upstream),
        });
        const ownedCookie = buildOwnedJobsCookie(user.id, parsed.job_id);
        if (ownedCookie) {
          response.cookies.set(ownedCookie);
        }
        return response;
      }
    } catch {
      // ignore parse errors
    }
  }

  return new Response(rawText, {
    status: upstream.status,
    headers: forwardJsonHeaders(upstream),
  });
}
