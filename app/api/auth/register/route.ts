import { NextResponse } from "next/server";

import { extractClientIp } from "@/lib/billing/anti-abuse";
import {
  createUserSessionToken,
  userSessionCookieOptions,
} from "@/lib/billing/session";
import {
  getUserProfile,
  isBillingStoreConfigured,
  registerUser,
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
    email?: string;
    password?: string;
    referralCode?: string;
  } | null;

  if (!body?.email || !body?.password) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }

  try {
    const user = await registerUser({
      email: body.email,
      password: body.password,
      referralCode: body.referralCode,
      signupIp: extractClientIp(request),
    });
    const token = createUserSessionToken(user);
    const profile = await getUserProfile(user.id);

    const response = NextResponse.json({ user: profile }, { status: 201 });
    response.cookies.set({
      ...userSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "registration_failed";
    const status =
      msg === "invalid_email" ||
      msg === "disposable_email" ||
      msg === "password_too_short" ||
      msg === "email_exists"
        ? 400
        : msg === "signup_rate_limited"
          ? 429
          : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}
