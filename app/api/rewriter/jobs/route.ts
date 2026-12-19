import { NextResponse } from "next/server";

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

  const upstream = await detectorFetch("/rewrite/jobs", {
    method: "POST",
    headers: { "content-type": contentType },
    body,
  });

  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
