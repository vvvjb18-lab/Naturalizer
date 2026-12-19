import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

import { cookies } from "next/headers";

export const USER_COOKIE_NAME = "nat_user_session";
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

export interface UserSession {
  id: string;
  email: string;
}

function getSecret(): string | null {
  const secret =
    process.env.USER_SESSION_SECRET?.trim() ||
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    "";
  return secret.length >= 16 ? secret : null;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export function hashUserPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, Buffer.from(salt, "hex"), 32, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  }).toString("hex");
  return `scrypt:16384:8:1:${salt}:${derived}`;
}

export function verifyUserPassword(password: string, stored: string): boolean {
  const [alg, n, r, p, saltHex, hashHex] = stored.split(":");
  if (alg !== "scrypt" || !n || !r || !p || !saltHex || !hashHex) return false;
  try {
    const expected = Buffer.from(hashHex, "hex");
    const derived = scryptSync(
      password,
      Buffer.from(saltHex, "hex"),
      expected.length,
      { N: Number(n), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024 }
    );
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function createUserSessionToken(user: UserSession): string {
  const secret = getSecret();
  if (!secret) {
    throw new Error("USER_SESSION_SECRET is not configured");
  }
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(
    JSON.stringify({ id: user.id, email: user.email, exp })
  ).toString("base64url");
  const sig = sign(payload, secret);
  return `${payload}.${sig}`;
}

export function verifyUserSessionToken(token: string): UserSession | null {
  const secret = getSecret();
  if (!secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = sign(payload, secret);
  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { id?: string; email?: string; exp?: number };
    if (
      typeof data.id !== "string" ||
      typeof data.email !== "string" ||
      typeof data.exp !== "number"
    ) {
      return null;
    }
    if (data.exp < Math.floor(Date.now() / 1000)) return null;
    return { id: data.id, email: data.email };
  } catch {
    return null;
  }
}

export function getCurrentUser(): UserSession | null {
  try {
    const token = cookies().get(USER_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyUserSessionToken(token);
  } catch {
    return null;
  }
}

export function userSessionCookieOptions() {
  return {
    name: USER_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
