"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Check,
  Coins,
  Copy,
  Download,
  FileEdit,
  GraduationCap,
  Loader2,
  LogOut,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { AccountHistoryIcon, PrivacyShieldIcon } from "@/components/brand-icons";
import { useSite } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type LedgerFilter = "all" | "credit" | "debit" | "refund";

function timeGreeting(zh: boolean) {
  const h = new Date().getHours();
  if (h < 6) return zh ? "夜深了，辛苦趕稿" : "Burning the midnight oil";
  if (h < 12) return zh ? "早安" : "Good morning";
  if (h < 18) return zh ? "午安" : "Good afternoon";
  return zh ? "晚上好" : "Good evening";
}

function ledgerKindLabel(kind: string, zh: boolean) {
  const map: Record<string, [string, string]> = {
    signup_bonus: ["開戶體驗禮", "Welcome bonus"],
    edu_bonus: [".edu.hk 學生禮遇", ".edu.hk student bonus"],
    stripe_topup: ["Stripe 儲值", "Stripe top-up"],
    first_topup_bonus: ["首充加贈", "First top-up bonus"],
    referral_bonus: ["邀請好友獎勵", "Referral reward"],
    redeem_code: ["兌換碼入帳", "Redeem code"],
    detector_use: ["AI 風險預檢", "AI pre-screen"],
    rewriter_use: ["自動降 AI 改寫", "Automated rewrite"],
    refund: ["達標／系統退點保障", "Guarantee / error refund"],
    admin_adjust: ["系統調整", "Adjustment"],
  };
  const pair = map[kind];
  return pair ? (zh ? pair[0] : pair[1]) : kind;
}

export function AccountClient() {
  const { locale } = useSite();
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const zh = locale === "zh";

  const [filter, setFilter] = useState<LedgerFilter>("all");
  const [copied, setCopied] = useState(false);

  if (loading) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-6xl items-center justify-center px-6 py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </section>
    );
  }

  if (!user) {
    return (
      <section className="border-b border-border/60 bg-muted/30">
        <div className="mx-auto max-w-md px-6 py-24 text-center">
          <Card className="p-8 shadow-none">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Wallet className="h-5 w-5" />
            </div>
            <h1 className="mt-5 text-xl font-semibold text-foreground">
              {zh ? "請先登入查看個人中心" : "Sign in to view your account"}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {zh
                ? "支援 Google 一鍵登入或常用電郵；開戶即送 1 點免費完整預檢（.edu.hk 再送 2 點）。"
                : "Sign in with Google or email. Get +1 free highlighted pre-screen on sign-up (+2 more for .edu.hk)."}
            </p>
            <Button asChild className="mt-6 w-full rounded-full">
              <Link href="/billing">
                {zh ? "前往登入 / 註冊" : "Sign in / Sign up"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </Card>
        </div>
      </section>
    );
  }

  const displayName = user.email.split("@")[0] || user.email;
  const initial = (user.email.trim()[0] || "U").toUpperCase();
  const usageCount = user.ledger.filter(
    (r) => r.kind === "detector_use" || r.kind === "rewriter_use"
  ).length;
  const refundCount = user.ledger.filter((r) => r.kind === "refund").length;

  const filteredLedger = user.ledger.filter((row) => {
    if (filter === "credit") return row.delta > 0 && row.kind !== "refund";
    if (filter === "debit") return row.delta < 0;
    if (filter === "refund") return row.kind === "refund";
    return true;
  });

  function copyReferral() {
    if (!user) return;
    const url = `${window.location.origin}/billing?ref=${user.referralCode}`;
    navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function exportCsv() {
    if (!user) return;
    const header = "Date,Type,Delta,BalanceAfter,Note\n";
    const rows = user.ledger
      .map((r) => {
        const note = `"${(r.note || "").replace(/"/g, '""')}"`;
        return `${r.createdAt},${r.kind},${r.delta},${r.balanceAfter},${note}`;
      })
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `naturalizer-credits-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  return (
    <section className="min-h-full bg-background">
      <div className="surface-glass sticky top-14 z-30 border-b border-border/70 dark:border-white/[0.07] lg:top-0">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/15">
              <AccountHistoryIcon className="h-[18px] w-[18px]" />
            </span>
            <h1 className="truncate text-base font-semibold tracking-tight text-foreground">
              {zh ? "個人中心與紀錄" : "Account & History"}
            </h1>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 sm:inline-flex">
            <PrivacyShieldIcon className="h-3.5 w-3.5" />
            {zh ? "0 入庫私隱保護中" : "Zero-repo privacy active"}
          </span>
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-8">
        {/* Profile Hero Card */}
        <Card className="p-6 shadow-none sm:p-7">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-foreground text-lg font-semibold text-background">
                {initial}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-primary">
                  {timeGreeting(zh)}，{displayName}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                    {user.email}
                  </h1>
                  {user.isEduHk ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                      <GraduationCap className="h-3 w-3" />
                      {zh ? ".edu.hk 認證學生" : ".edu.hk Verified"}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {zh ? "開戶日期：" : "Member since "}
                  {new Date(user.createdAt).toLocaleDateString()}
                  {" · "}
                  {zh ? "0 入庫私隱保護中" : "Zero-repo privacy active"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button asChild size="sm" className="rounded-full">
                <Link href="/billing">
                  <Coins className="h-3.5 w-3.5" />
                  {zh ? "點數儲值" : "Top up"}
                </Link>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleLogout}
                className="rounded-full"
              >
                <LogOut className="h-3.5 w-3.5" />
                {zh ? "登出" : "Sign out"}
              </Button>
            </div>
          </div>
        </Card>

        {/* 4 KPI Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5 shadow-none">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{zh ? "可用點數餘額" : "Available credits"}</span>
              <Coins className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
              {user.credits}
            </p>
            <Link
              href="/billing"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              {zh ? "前往儲值（HK$38 起）" : "Top up from HK$38"}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </Card>

          <Card className="p-5 shadow-none">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{zh ? "免費預告體驗額度" : "Free teaser checks"}</span>
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
              {user.freeTeaserRemaining}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                / 2
              </span>
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {zh
                ? "0 點時仍可看總分＋首句高亮"
                : "Usable at 0 credits (summary + top sentence)"}
            </p>
          </Card>

          <Card className="p-5 shadow-none">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{zh ? "已成功邀請同學" : "Friends referred"}</span>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
              {user.referralCount}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {zh
                ? `已領獎勵 ${user.referralCount * 3} 點（每邀請 +3 點）`
                : `Earned +${user.referralCount * 3} credits (+3 each)`}
            </p>
          </Card>

          <Card className="p-5 shadow-none">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{zh ? "累計使用與保障" : "Total runs & refunds"}</span>
              <ShieldCheck className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
              {usageCount}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {zh
                ? `含 ${refundCount} 次達標／系統自動退點`
                : `${refundCount} automatic protection refund(s)`}
            </p>
          </Card>
        </div>

        {/* Quick Action Launchers */}
        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/detector"
            className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ScanSearch className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                1 {zh ? "點 / 次" : "credit"}
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-foreground group-hover:text-primary">
              {zh ? "Turnitin 逐句風險預檢" : "Turnitin Highlighted Pre-Screen"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {zh
                ? "10–30 秒標出高風險句子與機率分佈，0 入庫風險，適合手搓修改前後驗證。"
                : "10–30s zero-repo sentence highlights and risk bands for safe pre-submission checks."}
            </p>
          </Link>

          <Link
            href="/rewriter"
            className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FileEdit className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                5 {zh ? "點 / 篇" : "credits"}
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-foreground group-hover:text-primary">
              {zh ? "全自動降 AI 學術改寫" : "Automated Academic Rewriter"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {zh
                ? "不按字數跳錶，鎖定數字、APA 引用與原 Word 排版；未達 <20% 目標自動退點保障。"
                : "Flat per-essay rewrite locking numbers, APA citations, and Word layout with refund guarantee."}
            </p>
          </Link>
        </div>

        {/* Referral Quick Share Strip */}
        <Card className="flex flex-col justify-between gap-4 border-primary/20 bg-primary/[0.04] p-5 shadow-none sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-foreground">
              {zh
                ? "專屬邀請碼 · 好友首充雙方各自動 +3 點"
                : "Your referral link · +3 credits each on friend's first top-up"}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {zh
                ? "丟到小組或宿舍群，對方首充後你與好友同時入帳 3 點（夠免費做 3 次逐句高亮預檢）。"
                : "Share with classmates — both of you receive +3 credits automatically on their first top-up."}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <code className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground">
              {user.referralCode}
            </code>
            <Button
              type="button"
              size="sm"
              onClick={copyReferral}
              className="rounded-full"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied
                ? zh
                  ? "已複製"
                  : "Copied"
                : zh
                  ? "複製連結"
                  : "Copy link"}
            </Button>
          </div>
        </Card>

        {/* Past Detector & Rewriter Jobs History */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4 dark:border-white/[0.06]">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                {zh ? "過往任務紀錄" : "Past Jobs History"}
              </h2>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {zh
                  ? "僅記錄任務狀態與風險分數，不保存論文原文內容"
                  : "Tracks job status & scores only — never stores essay text"}
              </p>
            </div>
            <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
              {(user.jobs ?? []).length}
            </span>
          </div>

          {!user.jobs || user.jobs.length === 0 ? (
            <p className="px-5 py-8 text-center text-xs text-muted-foreground">
              {zh
                ? "尚無預檢或改寫任務紀錄。"
                : "No pre-screen or rewrite jobs yet."}
            </p>
          ) : (
            <div className="divide-y divide-border/70 text-xs dark:divide-white/[0.06]">
              {user.jobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          job.kind === "rewriter"
                            ? "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300"
                            : "bg-primary/12 text-primary"
                        )}
                      >
                        {job.kind === "rewriter"
                          ? zh
                            ? "自動改寫"
                            : "Rewriter"
                          : zh
                            ? "AI 預檢"
                            : "Pre-screen"}
                      </span>
                      <span className="truncate font-medium text-foreground">
                        {job.title || job.jobId}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {new Date(job.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    {typeof job.scoreLt20 === "number" ? (
                      <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-foreground">
                        &lt;20%: {(job.scoreLt20 * 100).toFixed(0)}%
                      </span>
                    ) : null}
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                        job.status === "done"
                          ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                          : job.status === "error"
                            ? "bg-rose-500/12 text-rose-700 dark:text-rose-300"
                            : "bg-amber-500/12 text-amber-700 dark:text-amber-300"
                      )}
                    >
                      {job.status === "done"
                        ? zh
                          ? "已完成"
                          : "Done"
                        : job.status === "error"
                          ? zh
                            ? "失敗已退點"
                            : "Failed (Refunded)"
                          : zh
                            ? "處理中"
                            : "Running"}
                    </span>
                    {job.kind === "rewriter" && job.status === "done" ? (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="h-7 rounded-full px-3 text-[11px]"
                      >
                        <a
                          href={`/api/rewriter/jobs/${encodeURIComponent(job.jobId)}/download`}
                        >
                          <Download className="h-3 w-3" />
                          {zh ? "下載" : "Download"}
                        </a>
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Full Credit Ledger with Filters & CSV Export */}
        <Card className="overflow-hidden shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-foreground">
              {zh ? "點數收支與使用明細" : "Credit & Usage Ledger"}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-border bg-muted/40 p-0.5 text-[11px]">
                {(
                  [
                    ["all", zh ? "全部" : "All"],
                    ["credit", zh ? "入帳" : "Added"],
                    ["debit", zh ? "消費" : "Used"],
                    ["refund", zh ? "退點保障" : "Refunds"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={cn(
                      "rounded-full px-2.5 py-1 font-medium transition-colors",
                      filter === key
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {user.ledger.length > 0 ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={exportCsv}
                  className="h-7 rounded-full px-3 text-[11px]"
                >
                  <Download className="h-3 w-3" />
                  {zh ? "匯出 CSV" : "Export CSV"}
                </Button>
              ) : null}
            </div>
          </div>

          {filteredLedger.length === 0 ? (
            <p className="px-5 py-10 text-center text-xs text-muted-foreground">
              {zh ? "目前沒有符合條件的紀錄。" : "No records match this filter."}
            </p>
          ) : (
            <div className="divide-y divide-border text-xs">
              {filteredLedger.map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-4 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-foreground">
                        {ledgerKindLabel(row.kind, zh)}
                      </span>
                      {row.note ? (
                        <span className="truncate text-[11px] text-muted-foreground">
                          · {row.note}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {new Date(row.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <span
                      className={cn(
                        "font-semibold",
                        row.delta >= 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-foreground"
                      )}
                    >
                      {row.delta >= 0 ? `+${row.delta}` : row.delta}{" "}
                      {zh ? "點" : "cr"}
                    </span>
                    <p className="text-[10px] text-muted-foreground">
                      {zh ? "餘額" : "Bal"} {row.balanceAfter}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </section>
  );
}
