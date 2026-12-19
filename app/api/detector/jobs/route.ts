import { NextResponse } from "next/server";

import {
  detectorApiConfig,
  detectorFetch,
  forwardJsonHeaders,
} from "@/lib/detector-server";
import { DETECTOR_MAX_BYTES } from "@/lib/detector";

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

  const upstream = await detectorFetch("/jobs", {
    method: "POST",
    headers,
    body,
  });

  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: forwardJsonHeaders(upstream),
  });
}
