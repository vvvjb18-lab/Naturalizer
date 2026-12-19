"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { useSite } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function OAuthCallbackPage() {
  const router = useRouter();
  const { locale } = useSite();
  const { refreshUser } = useAuth();
  const zh = locale === "zh";
  const [error, setError] = useState("");

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    const errDesc =
      hash.get("error_description") ||
      query.get("error_description") ||
      hash.get("error") ||
      query.get("error");

    if (errDesc) {
      setError(errDesc);
      return;
    }

    const accessToken = hash.get("access_token");
    if (!accessToken) {
      setError(
        zh
          ? "未收到登入憑證，請返回重試。"
          : "Missing sign-in token. Please try again."
      );
      return;
    }

    fetch("/api/auth/oauth/exchange", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ accessToken }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const json = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(json?.error || "oauth_failed");
        }
        await refreshUser();
        router.replace("/dashboard");
        router.refresh();
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : zh
              ? "登入失敗，請稍後再試。"
              : "Sign-in failed. Please try again."
        );
      });
  }, [refreshUser, router, zh]);

  return (
    <section className="mx-auto flex min-h-[50vh] max-w-md items-center justify-center px-6 py-20">
      <Card className="w-full p-6 text-center shadow-none">
        {error ? (
          <div className="space-y-4">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-foreground">
              {zh ? "一鍵登入未能完成" : "Could not complete sign-in"}
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {error}
            </p>
            <Button asChild size="sm" className="rounded-full">
              <Link href="/billing">
                {zh ? "返回登入頁" : "Back to sign-in"}
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3 py-4">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
            <p className="text-sm font-medium text-foreground">
              {zh ? "正在驗證帳戶並領取點數…" : "Verifying your account…"}
            </p>
          </div>
        )}
      </Card>
    </section>
  );
}
