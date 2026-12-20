import { NextResponse } from "next/server";

import { isBillingEnforced } from "@/lib/billing/packs";
import { getCurrentUser } from "@/lib/billing/session";
import { detectorFetch } from "@/lib/detector-server";
import { userOwnsJob } from "@/lib/security/job-ownership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const JOB_ID = /^[A-Za-z0-9_-]{8,80}$/;

/** Streams the rewritten DOCX from the self-hosted service to the browser. */
export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  if (!JOB_ID.test(params.id)) {
    return NextResponse.json({ error: "job_not_found" }, { status: 404 });
  }

  if (isBillingEnforced()) {
    const user = getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "auth_required" }, { status: 401 });
    }
    if (!userOwnsJob(user.id, params.id)) {
      return NextResponse.json({ error: "job_not_found" }, { status: 404 });
    }
  }

  const upstream = await detectorFetch(
    `/rewrite/jobs/${encodeURIComponent(params.id)}/download`,
    { method: "GET" }
  );

  if (!upstream.ok) {
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }

  const headers = new Headers();
  headers.set(
    "content-type",
    upstream.headers.get("content-type") || "application/octet-stream"
  );
  const disposition = upstream.headers.get("content-disposition");
  if (disposition) headers.set("content-disposition", disposition);
  headers.set("cache-control", "no-store");

  return new Response(upstream.body, { status: 200, headers });
}
