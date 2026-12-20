import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

export const OWNED_JOBS_COOKIE = "nat_owned_jobs";
const MAX_OWNED_JOBS = 15;
const OWNED_JOBS_TTL_SECONDS = 2 * 60 * 60; // 2 hours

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

interface OwnedJobsPayload {
  uid: string;
  jobs: string[];
  exp: number;
}

function readOwnedJobsForUser(userId: string): string[] {
  const secret = getSecret();
  if (!secret) return [];
  const raw = cookies().get(OWNED_JOBS_COOKIE)?.value;
  if (!raw) return [];
  const parts = raw.split(".");
  if (parts.length !== 2) return [];
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return [];

  const expectedSig = sign(payloadB64, secret);
  if (!safeEqual(sig, expectedSig)) return [];

  try {
    const data = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as Partial<OwnedJobsPayload>;
    if (
      data.uid !== userId ||
      !Array.isArray(data.jobs) ||
      typeof data.exp !== "number" ||
      data.exp < Math.floor(Date.now() / 1000)
    ) {
      return [];
    }
    return data.jobs.filter((j): j is string => typeof j === "string");
  } catch {
    return [];
  }
}

/**
 * Verifies that the authenticated user created `jobId` via our HMAC-signed
 * HttpOnly job-ownership cookie.
 */
export function userOwnsJob(userId: string, jobId: string): boolean {
  const owned = readOwnedJobsForUser(userId);
  return owned.includes(jobId);
}

/**
 * Produces a refreshed Set-Cookie payload adding `jobId` to the user's
 * HMAC-signed ownership list.
 */
export function buildOwnedJobsCookie(userId: string, jobId: string) {
  const secret = getSecret();
  if (!secret) return null;

  const existing = readOwnedJobsForUser(userId).filter((id) => id !== jobId);
  const nextJobs = [jobId, ...existing].slice(0, MAX_OWNED_JOBS);
  const payload: OwnedJobsPayload = {
    uid: userId,
    jobs: nextJobs,
    exp: Math.floor(Date.now() / 1000) + OWNED_JOBS_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = sign(payloadB64, secret);

  return {
    name: OWNED_JOBS_COOKIE,
    value: `${payloadB64}.${sig}`,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: OWNED_JOBS_TTL_SECONDS,
  };
}
