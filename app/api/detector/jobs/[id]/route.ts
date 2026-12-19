import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { detectorFetch, forwardJsonHeaders } from "@/lib/detector-server";
import type { DetectorJob, DetectorSentence } from "@/lib/detector";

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

  const teaserJobId = cookies().get("nat_teaser_job")?.value;
  if (teaserJobId && teaserJobId === params.id) {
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
