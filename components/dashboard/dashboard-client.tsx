"use client";

import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  GraduationCap,
  Loader2,
  Plus,
} from "lucide-react";
import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import {
  CreditGemIcon,
  DetectScanIcon,
  PrivacyShieldIcon,
  RewriteSparkIcon,
  StudioHomeIcon,
} from "@/components/brand-icons";
import { EngineStatusBar } from "@/components/engine-status-bar";
import { useSite } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function greetingText(zh: boolean) {
  const h = new Date().getHours();
  if (h < 6) return zh ? "凌晨辛苦了" : "Working late";
  if (h < 12) return zh ? "早安" : "Good morning";
  if (h < 18) return zh ? "午安" : "Good afternoon";
  return zh ? "晚安" : "Good evening";
}

function kindLabel(kind: string, zh: boolean) {
  const map: Record<string, [string, string]> = {
    signup_bonus: ["開戶迎新獎勵", "Welcome bonus"],
    edu_bonus: [".edu.hk 學生加贈", ".edu.hk student bonus"],
    referral_bonus: ["邀請好友獎勵", "Referral bonus"],
    stripe_topup: ["點數儲值", "Credits top-up"],
    redeem_code: ["兌換碼充值", "Promo code"],
    detector_use: ["AI 風險預檢", "AI Pre-screen"],
    rewriter_use: ["自動降 AI 改寫", "Auto Rewriter"],
    refund: ["系統／未達標退點", "Auto-refund"],
  };
  const pair = map[kind];
  if (!pair) return kind;
  return zh ? pair[0] : pair[1];
}

function shortDate(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

/**
 * Action-First Bento Studio Home (Apple iCloud × Google NotebookLM pattern):
 * - Row 1 (6 + 6): Two airy, tactile hero action cards (AI Pre-screen & Auto Rewriter)
 * - Row 2 (7 + 5): Recent Activity / Quick Start + Live Wallet & Referral Card
 * - Mobile (< 1024px): Collapses cleanly into a 1-column stack with zero overflow
 */
export function DashboardClient() {
  const { locale } = useSite();
  const { user, loading } = useAuth();
  const zh = locale === "zh";
  const [copied, setCopied] = useState(false);

  if (loading && !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <p className="text-sm text-muted-foreground">
          {zh ? "請先登入以進入工作台。" : "Please sign in to open your workspace."}
        </p>
        <Button asChild className="mt-4 rounded-full">
          <Link href="/billing">{zh ? "前往登入" : "Sign in"}</Link>
        </Button>
      </div>
    );
  }

  const displayName = user.email.split("@")[0] || user.email;
  const recentLedger = user.ledger.slice(0, 5);
  const hasToolUsage = user.ledger.some(
    (item) => item.kind === "detector_use" || item.kind === "rewriter_use"
  );
  const detectRuns = user.credits;
  const rewriteRuns = Math.floor(user.credits / 5);

  function copyInvite() {
    if (!user) return;
    const url = `${window.location.origin}/billing?ref=${user.referralCode}`;
    navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="min-h-full bg-background">
      {/* Sticky Workspace Header Bar */}
      <div className="surface-glass sticky top-14 z-30 border-b border-border/70 dark:border-white/[0.07] lg:top-0">
        <div className="mx-auto flex h-14 w-full max-w-[1160px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/15">
              <StudioHomeIcon className="h-[18px] w-[18px]" />
            </span>
            <h1 className="truncate text-base font-semibold tracking-tight text-foreground">
              {zh ? "工作台總覽" : "Studio Home"}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 sm:inline-flex">
              <PrivacyShieldIcon className="h-3.5 w-3.5" />
              {zh ? "0 入庫私隱保護中" : "Zero-repo privacy"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Bento Canvas */}
      <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Compact Greeting Row */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-[28px]">
              {greetingText(zh)}，{displayName}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {zh
                ? "選擇工具開始處理論文，或檢視帳戶點數與最近動態。"
                : "Pick a tool to start working on your paper, or review recent activity."}
            </p>
          </div>
          <div className="shrink-0">
            <EngineStatusBar mode="detector" />
          </div>
        </div>

        {/* 12-Column Responsive Bento Grid (Max 2 cards per row on desktop, 1 col on mobile) */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Row 1 Left (6 cols): AI Risk Pre-screen */}
          <Link
            href="/detector"
            className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_14px_34px_-14px_rgba(22,104,243,0.18)] dark:border-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_14px_34px_-14px_rgba(0,0,0,0.6)] dark:hover:border-primary/45 lg:col-span-6"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/15 transition-transform duration-200 group-hover:scale-105">
                  <DetectScanIcon className="h-6 w-6" />
                </span>
                {user.credits === 0 && user.freeTeaserRemaining > 0 ? (
                  <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    {zh
                      ? `免費體驗剩 ${user.freeTeaserRemaining} 次`
                      : `${user.freeTeaserRemaining} free scans left`}
                  </span>
                ) : (
                  <span className="rounded-full border border-border/80 bg-muted/60 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
                    {zh ? "1 點 / 次" : "1 cr / scan"}
                  </span>
                )}
              </div>

              <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
                {zh ? "AI 風險預檢" : "AI Risk Pre-screen"}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {zh
                  ? "上傳 PDF、DOCX 或貼上段落，約 15 秒輸出 Turnitin 風格逐句高亮風險報告。"
                  : "Upload PDF/DOCX or paste text for a Turnitin-style sentence-highlighted risk report in ~15s."}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/60 pt-4 dark:border-white/[0.06]">
              <span className="text-xs text-muted-foreground">
                {zh ? "PDF · DOCX · TXT · 零入庫" : "PDF · DOCX · TXT · Zero-repo"}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-transform duration-150 group-hover:translate-x-0.5">
                {zh ? "開始預檢" : "Open tool"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </Link>

          {/* Row 1 Right (6 cols): Automated Academic Rewriter */}
          <Link
            href="/rewriter"
            className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-[0_14px_34px_-14px_rgba(99,102,241,0.18)] dark:border-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_14px_34px_-14px_rgba(0,0,0,0.6)] dark:hover:border-indigo-400/45 lg:col-span-6"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 ring-1 ring-indigo-500/15 transition-transform duration-200 group-hover:scale-105">
                  <RewriteSparkIcon className="h-6 w-6" />
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    {zh ? "未達標退點" : "Auto-refund"}
                  </span>
                  <span className="rounded-full border border-border/80 bg-muted/60 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
                    {zh ? "5 點 / 篇" : "5 cr / paper"}
                  </span>
                </div>
              </div>

              <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
                {zh ? "自動降 AI 改寫" : "Automated Rewriter"}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {zh
                  ? "5 階段學術降重流程，鎖定數字、APA 引用與 Word 原版排版，改完自動複檢。"
                  : "5-stage academic rewriting that locks numbers, APA citations, and Word formatting with post-check."}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/60 pt-4 dark:border-white/[0.06]">
              <span className="text-xs text-muted-foreground">
                {zh ? "DOCX · TXT · 目標 <20%" : "DOCX · TXT · Target <20%"}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-transform duration-150 group-hover:translate-x-0.5">
                {zh ? "上傳改寫" : "Open tool"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </Link>

          {/* Row 2 Left (7 cols): Recent Activity & Quick Workflow */}
          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)] dark:border-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_14px_34px_-14px_rgba(0,0,0,0.6)] lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold tracking-tight text-foreground">
                  {zh ? "最近動態" : "Recent Activity"}
                </h3>
                <Link
                  href="/account"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  {zh ? "完整明細 →" : "View all →"}
                </Link>
              </div>

              {!hasToolUsage ? (
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
                      STEP 01
                    </span>
                    <p className="mt-1 text-xs font-medium text-foreground">
                      {zh ? "先做 1 點 AI 預檢" : "Run a 1-credit pre-screen"}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                      {zh
                        ? "找出高風險句，若已在安全區可直接交稿。"
                        : "Spot risky sentences—if already safe, submit directly."}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-500">
                      STEP 02
                    </span>
                    <p className="mt-1 text-xs font-medium text-foreground">
                      {zh ? "偏高再用自動改寫" : "Auto-rewrite if needed"}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                      {zh
                        ? "5 點整篇降重並保留 Word 排版，未達標自動退點。"
                        : "5 credits to rewrite while preserving Word layout."}
                    </p>
                  </div>
                </div>
              ) : null}

              {recentLedger.length > 0 ? (
                <ul className="mt-4 divide-y divide-border/60 dark:divide-white/[0.06]">
                  {recentLedger.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            "h-2 w-2 shrink-0 rounded-full",
                            entry.delta > 0
                              ? "bg-emerald-500"
                              : entry.kind === "rewriter_use"
                                ? "bg-indigo-500"
                                : "bg-primary"
                          )}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-foreground">
                            {kindLabel(entry.kind, zh)}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {shortDate(entry.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p
                          className={cn(
                            "font-mono text-xs font-semibold tabular-nums",
                            entry.delta > 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-foreground"
                          )}
                        >
                          {entry.delta > 0 ? `+${entry.delta}` : entry.delta}{" "}
                          {zh ? "點" : "cr"}
                        </p>
                        <p className="font-mono text-[10px] tabular-nums text-muted-foreground">
                          {zh ? "餘" : "Bal"} {entry.balanceAfter}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-6 text-xs text-muted-foreground">
                  {zh ? "尚無點數異動紀錄。" : "No credit activity yet."}
                </p>
              )}
            </div>
          </div>

          {/* Row 2 Right (5 cols): Wallet & Account Status */}
          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-border/80 bg-gradient-to-br from-card via-card to-primary/[0.05] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)] dark:border-white/[0.08] dark:from-card dark:via-card dark:to-primary/[0.12] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_14px_34px_-14px_rgba(0,0,0,0.6)] lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <CreditGemIcon className="h-4 w-4" />
                  {zh ? "點數錢包" : "Credits Wallet"}
                </span>
                {user.isEduHk ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    <GraduationCap className="h-3 w-3" />
                    .edu.hk
                  </span>
                ) : (
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] text-muted-foreground">
                    {zh ? "標準帳戶" : "Standard"}
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-semibold tabular-nums tracking-tight text-foreground">
                  {user.credits}
                </span>
                <span className="text-sm text-muted-foreground">
                  {zh ? "可用點數" : "credits available"}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {user.credits > 0
                  ? zh
                    ? `可進行 ${detectRuns} 次完整逐句預檢，或 ${rewriteRuns} 次全自動降 AI 改寫。`
                    : `Enough for ${detectRuns} full highlighted scans or ${rewriteRuns} automated rewrites.`
                  : user.freeTeaserRemaining > 0
                    ? zh
                      ? `目前餘額為 0，但仍享有 ${user.freeTeaserRemaining} 次免費基礎預檢體驗。`
                      : `0 paid credits, with ${user.freeTeaserRemaining} free basic scans remaining.`
                    : zh
                      ? "點數已用完，一次買斷儲值即刻啟用（不自動續費）。"
                      : "Out of credits. Top up anytime with one-time packs (no subscription)."}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <Button asChild size="sm" className="rounded-full">
                <Link href="/billing">
                  <Plus className="h-3.5 w-3.5" />
                  {zh ? "儲值點數" : "Top up"}
                </Link>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={copyInvite}
                className="rounded-full"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    {zh ? "已複製連結" : "Copied"}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {zh ? "邀請 +3 點" : "Invite +3"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
