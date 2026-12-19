import { NextResponse } from "next/server";

import {
  createUserSessionToken,
  userSessionCookieOptions,
} from "@/lib/billing/session";
import {
  authenticateUser,
  getUserProfile,
  isBillingStoreConfigured,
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
  } | null;

  if (!body?.email || !body?.password) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }

  try {
    const user = await authenticateUser({
      email: body.email,
      password: body.password,
    });
    if (!user) {
      return NextResponse.json(
        { error: "invalid_credentials" },
        { status: 401 }
      );
    }

    const token = createUserSessionToken(user);
    const profile = await getUserProfile(user.id);

    const response = NextResponse.json({ user: profile });
    response.cookies.set({
      ...userSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "login_failed" }, { status: 500 });
  }
}
