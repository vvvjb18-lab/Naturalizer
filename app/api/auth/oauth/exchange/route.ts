import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { extractClientIp } from "@/lib/billing/anti-abuse";
import {
  createUserSessionToken,
  userSessionCookieOptions,
} from "@/lib/billing/session";
import {
  findOrCreateOAuthUser,
  getUserProfile,
  isBillingStoreConfigured,
  verifySupabaseAccessToken,
} from "@/lib/billing/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isBillingStoreConfigured()) {
    return NextResponse.json(
      { error: "billing_not_configured" },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    accessToken?: string;
  } | null;

  const accessToken = body?.accessToken?.trim();
  if (!accessToken) {
    return NextResponse.json({ error: "missing_token" }, { status: 400 });
  }

  try {
    const verified = await verifySupabaseAccessToken(accessToken);
    if (!verified) {
      return NextResponse.json({ error: "invalid_token" }, { status: 401 });
    }

    const referralCode = cookies().get("nat_ref_code")?.value;
    const user = await findOrCreateOAuthUser({
      email: verified.email,
      referralCode,
      signupIp: extractClientIp(request),
    });

    const token = createUserSessionToken({ id: user.id, email: user.email });
    const profile = await getUserProfile(user.id);

    const response = NextResponse.json({
      user: profile,
      isNew: user.isNew,
    });
    response.cookies.set({
      ...userSessionCookieOptions(),
      value: token,
    });
    response.cookies.set({
      name: "nat_ref_code",
      value: "",
      httpOnly: true,
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "oauth_failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
