"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

import { useSite } from "@/components/providers";
import { cn } from "@/lib/utils";

interface StatusPayload {
  detectorOnline: boolean;
  rewriterOnline: boolean;
  warm: boolean;
  checkedAt: string;
}

/**
 * Real-time engine health strip + verified calibration benchmarks.
 * Polls /api/status on mount so visitors see live service readiness
 * rather than static or stale status badges.
 */
export function EngineStatusBar({ mode }: { mode: "detector" | "rewriter" }) {
  const { locale } = useSite();
  const zh = locale === "zh";
  const [status, setStatus] = useState<StatusPayload | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: StatusPayload | null) => {
        if (active && data) setStatus(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const online =
    mode === "detector"
      ? Boolean(status?.detectorOnline)
      : Boolean(status?.rewriterOnline);

  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px]">
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium",
          status === null
            ? "border-border bg-background text-muted-foreground"
            : online
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
        )}
      >
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            status === null
              ? "bg-muted-foreground/50"
              : online
                ? "animate-pulse bg-emerald-500"
                : "bg-amber-500"
          )}
        />
        {status === null
          ? zh
            ? "正在檢查引擎狀態…"
            : "Checking engine status…"
          : online
            ? mode === "detector"
              ? zh
                ? "預檢引擎在線就緒（10–30 秒）"
                : "Pre-screen engine online (10–30s)"
              : zh
                ? "自動改寫引擎在線就緒（3–8 分鐘）"
                : "Rewriter engine online (3–8 min)"
            : zh
              ? "引擎目前離線或維護中"
              : "Engine currently offline"}
      </span>

      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        {zh
          ? "137 篇人類高分論文 0% 誤報 · 未見官方報告 91.7% 校準一致"
          : "0% FPR on 137 human essays · 91.7% unseen Turnitin calibration"}
      </span>

      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-muted-foreground">
        {zh ? "系統異常自動全額退點" : "Auto-refund on system error"}
      </span>
    </div>
  );
}
