import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_PROVIDERS = new Set(["google", "azure"]);

function resolveOrigin(request: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");
  const proto = request.headers.get("x-forwarded-proto") || "http";
  const host =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "localhost:3002";
  return `${proto}://${host}`;
}

/**
 * Starts a one-click Google or Microsoft (Azure) OAuth sign-in via Supabase
 * Auth, preserving any ?ref= referral code across the redirect in a cookie.
 */
export async function GET(request: Request) {
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  if (!supabaseUrl) {
    return NextResponse.redirect(
      new URL("/billing?oauth_error=not_configured", resolveOrigin(request))
    );
  }

  const url = new URL(request.url);
  const provider = (url.searchParams.get("provider") || "").toLowerCase();
  if (!ALLOWED_PROVIDERS.has(provider)) {
    return NextResponse.redirect(
      new URL("/billing?oauth_error=invalid_provider", resolveOrigin(request))
    );
  }

  const origin = resolveOrigin(request);
  const redirectTo = `${origin}/auth/callback`;
  const authUrl = new URL(`${supabaseUrl}/auth/v1/authorize`);
  authUrl.searchParams.set("provider", provider);
  authUrl.searchParams.set("redirect_to", redirectTo);
  if (provider === "azure") {
    authUrl.searchParams.set("scopes", "email");
  }

  const response = NextResponse.redirect(authUrl.toString());
  const ref = url.searchParams.get("ref")?.trim().toUpperCase();
  if (ref && /^NAT-[A-Z0-9]{4,12}$/.test(ref)) {
    response.cookies.set({
      name: "nat_ref_code",
      value: ref,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 600,
    });
  }

  return response;
}
