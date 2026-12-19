import { NextResponse } from "next/server";

import { detectorFetch, forwardJsonHeaders } from "@/lib/detector-server";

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

  const upstream = await detectorFetch(
    `/rewrite/jobs/${encodeURIComponent(params.id)}`,
    { method: "GET" }
  );

  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: forwardJsonHeaders(upstream),
  });
}
