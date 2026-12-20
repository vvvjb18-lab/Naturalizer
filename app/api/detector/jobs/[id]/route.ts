import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { isBillingEnforced } from "@/lib/billing/packs";
import { getCurrentUser } from "@/lib/billing/session";
import { getUserProfile, updateUserJob } from "@/lib/billing/store";
import { detectorFetch, forwardJsonHeaders } from "@/lib/detector-server";
import type { DetectorJob, DetectorSentence } from "@/lib/detector";
import { userOwnsJob } from "@/lib/security/job-ownership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const JOB_ID = /^[A-Za-z0-9_-]{8,80}$/;

function maskTeaserSentences(sentences: DetectorSentence[]): {
  masked: DetectorSentence[];
  lockedCount: number;
} {
  // Find the single highest-risk sentence to show as a free priming teaser
  let topRiskyIndex = -1;
  let topProb = -1;
  for (let idx = 0; idx < sentences.length; idx++) {
    const s = sentences[idx]!;
    if (s.band !== "low" && s.prob > topProb) {
      topProb = s.prob;
      topRiskyIndex = idx;
    }
  }

  let lockedCount = 0;
  const masked = sentences.map((s, idx) => {
    if (s.band !== "low" && idx !== topRiskyIndex) {
      lockedCount += 1;
      return {
        ...s,
        text: "This flagged sentence is hidden in free preview mode. Top up credits to unlock the exact highlight.",
        locked: true,
      };
    }
    return s;
  });

  return { masked, lockedCount };
}

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  if (!JOB_ID.test(params.id)) {
    return NextResponse.json({ error: "job_not_found" }, { status: 404 });
  }

  let currentUserId: string | null = null;
  if (isBillingEnforced()) {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "auth_required" }, { status: 401 });
    }
    if (!userOwnsJob(user.id, params.id)) {
      return NextResponse.json({ error: "job_not_found" }, { status: 404 });
    }
    currentUserId = user.id;
  }

  const upstream = await detectorFetch(
    `/jobs/${encodeURIComponent(params.id)}`,
    { method: "GET" }
  );

  const rawText = await upstream.text();
  if (!upstream.ok) {
    return new Response(rawText, {
      status: upstream.status,
      headers: forwardJsonHeaders(upstream),
    });
  }

  if (currentUserId) {
    try {
      const parsed = JSON.parse(rawText) as DetectorJob;
      if (parsed.status === "done") {
        updateUserJob({
          userId: currentUserId,
          jobId: params.id,
          status: "done",
          scoreLt20: parsed.result?.p_turnitin_lt20 ?? null,
        }).catch(() => {});
      } else if (parsed.status === "error") {
        updateUserJob({
          userId: currentUserId,
          jobId: params.id,
          status: "error",
        }).catch(() => {});
      }
    } catch {
      // ignore
    }
  }

  const teaserJobId = cookies().get("nat_teaser_job")?.value;
  let shouldMask = Boolean(teaserJobId && teaserJobId === params.id);
  if (!shouldMask && currentUserId) {
    const profile = await getUserProfile(currentUserId).catch(() => null);
    if (profile && profile.credits === 0) {
      shouldMask = true;
    }
  }

  if (shouldMask) {
    try {
      const payload = JSON.parse(rawText) as DetectorJob;
      if (payload.status === "done" && payload.result?.sentences?.length) {
        const { masked, lockedCount } = maskTeaserSentences(
          payload.result.sentences
        );
        payload.result.sentences = masked;
        payload.result.teaser_locked = lockedCount > 0;
        payload.result.locked_count = lockedCount;
        return NextResponse.json(payload, {
          headers: { "cache-control": "no-store" },
        });
      }
    } catch {
      // fall through
    }
  }

  return new Response(rawText, {
    status: upstream.status,
    headers: forwardJsonHeaders(upstream),
  });
}
