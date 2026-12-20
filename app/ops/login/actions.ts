"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  createAdminSession,
  isAdminConfigured,
  verifyAdminCredentials,
} from "@/lib/admin/session";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function login(formData: FormData) {
  if (!isAdminConfigured()) {
    redirect("/ops/login?error=config");
  }

  const identifier = String(formData.get("identifier") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!identifier || !password) {
    redirect("/ops/login?error=invalid");
  }

  const hdrs = headers();
  const ip =
    hdrs.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("cf-connecting-ip")?.trim() ||
    hdrs.get("x-real-ip")?.trim() ||
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  const ipLimit = checkRateLimit(`ops:ip:${ip}`, 8, 15 * 60_000);
  const idLimit = checkRateLimit(
    `ops:id:${identifier.toLowerCase()}`,
    8,
    15 * 60_000
  );
  if (!ipLimit.allowed || !idLimit.allowed) {
    redirect("/ops/login?error=invalid");
  }

  const user = verifyAdminCredentials(identifier, password);

  if (!user) {
    redirect("/ops/login?error=invalid");
  }

  createAdminSession(user);
  redirect("/ops");
}
