import { NextResponse } from "next/server";

import { detectorApiConfig, detectorFetch } from "@/lib/detector-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const checkedAt = new Date().toISOString();

  if (!detectorApiConfig()) {
    return NextResponse.json(
      {
        detectorOnline: false,
        rewriterOnline: false,
        warm: false,
        checkedAt,
      },
      { headers: { "cache-control": "no-store" } }
    );
  }

  try {
    const res = await detectorFetch("/health", { method: "GET" });
    if (!res.ok) {
      return NextResponse.json(
        {
          detectorOnline: false,
          rewriterOnline: false,
          warm: false,
          checkedAt,
        },
        { headers: { "cache-control": "no-store" } }
      );
    }

    const data = (await res.json()) as {
      ok?: boolean;
      warm?: boolean;
      rewriter?: { enabled?: boolean; generator_online?: boolean; max_words?: number };
    };

    return NextResponse.json(
      {
        detectorOnline: Boolean(data.ok),
        rewriterOnline: Boolean(
          data.ok && data.rewriter?.enabled && data.rewriter?.generator_online
        ),
        warm: Boolean(data.warm),
        maxWords: Number(data.rewriter?.max_words ?? 1200),
        checkedAt,
      },
      { headers: { "cache-control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        detectorOnline: false,
        rewriterOnline: false,
        warm: false,
        checkedAt,
      },
      { headers: { "cache-control": "no-store" } }
    );
  }
}
