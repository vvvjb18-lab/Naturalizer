import { NextResponse } from "next/server";

import { extractClientIp } from "@/lib/billing/anti-abuse";
import {
  createUserSessionToken,
  userSessionCookieOptions,
} from "@/lib/billing/session";
import {
  authenticateUser,
  getUserProfile,
  isBillingStoreConfigured,
} from "@/lib/billing/store";
import { checkRateLimit } from "@/lib/security/rate-limit";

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

  const ip = extractClientIp(request) || "unknown";
  const emailKey = body.email.trim().toLowerCase();
  const ipLimit = checkRateLimit(`login:ip:${ip}`, 12, 15 * 60_000);
  const emailLimit = checkRateLimit(`login:email:${emailKey}`, 10, 15 * 60_000);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    return NextResponse.json(
      { error: "too_many_attempts" },
      {
        status: 429,
        headers: {
          "retry-after": String(
            Math.max(ipLimit.retryAfterSec, emailLimit.retryAfterSec)
          ),
        },
      }
    );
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
