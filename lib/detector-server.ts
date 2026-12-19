const TIMEOUT_MS = 25_000;

export function detectorApiConfig() {
  const raw = process.env.DETECTOR_API_URL?.trim();
  if (!raw) return null;
  return {
    baseUrl: raw.replace(/\/+$/, ""),
    apiKey: process.env.DETECTOR_API_KEY?.trim() || "",
  };
}

export async function detectorFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const config = detectorApiConfig();
  if (!config) {
    return Response.json(
      { error: "detector_not_configured" },
      { status: 503 }
    );
  }

  const headers = new Headers(init.headers);
  if (config.apiKey) headers.set("x-api-key", config.apiKey);
  headers.set("accept", "application/json");

  try {
    return await fetch(`${config.baseUrl}${path}`, {
      ...init,
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    return Response.json(
      { error: "detector_unreachable" },
      { status: 502 }
    );
  }
}

export function forwardJsonHeaders(upstream: Response) {
  return {
    "content-type":
      upstream.headers.get("content-type") || "application/json; charset=utf-8",
    "cache-control": "no-store",
  };
}
