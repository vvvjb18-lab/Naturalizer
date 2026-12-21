"use client";

import Link from "next/link";
import { ArrowRight, Clock3, ShieldCheck } from "lucide-react";

import {
  DetectScanIcon,
  PrivacyShieldIcon,
  RewriteSparkIcon,
} from "@/components/brand-icons";
import { useSite } from "@/components/providers";
import { useInViewReveal } from "@/components/showcase/use-in-view";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * Acts 5 & 6 — Apple-Style Asymmetric Bento Specs + Honest Boundaries + Closing CTA.
 */
export function BentoSpecs() {
  const { locale } = useSite();
  const zh = locale === "zh";
  const { ref, visible } = useInViewReveal();

  return (
    <>
      <section
        id="bento-specs"
        className="scroll-mt-20 border-b border-border/60 bg-background"
      >
        <div
          ref={ref}
          className={cn(
            "mx-auto w-full max-w-6xl px-6 py-20 transition-all duration-700 ease-out md:py-24",
            visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          )}
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {zh ? "ACT 04 · 規格與誠實邊界" : "ACT 04 · SPECS & BOUNDARIES"}
            </p>
            <h2 className="mt-2.5 text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-4xl">
              {zh
                ? "每一項保障，都寫進系統規則。"
                : "Every guarantee is enforced in code."}
            </h2>
          </div>

          {/* 4-Tile Asymmetric Bento Grid (7+5, 5+7) */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Tile 1: 7 cols — Zero Repo */}
            <Card className="flex flex-col justify-between p-6 sm:p-7 md:col-span-7">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <PrivacyShieldIcon className="h-4 w-4" />
                  {zh ? "零入庫私隱設計" : "ZERO-REPO PRIVACY"}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {zh ? "算完即刪" : "Auto-deleted"}
                </span>
              </div>
              <div className="mt-5">
                <p className="font-mono text-5xl font-semibold tabular-nums tracking-tight text-foreground sm:text-6xl">
                  0%
                </p>
                <p className="mt-2 text-base font-semibold text-foreground">
                  {zh ? "絕不送交 Turnitin 或任何論文資料庫" : "Never indexed by Turnitin or any repository"}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {zh
                    ? "檔案僅於自架獨立伺服器記憶體內運算，完成後立即清除暫存，杜絕交稿前自查反變重複率異常。"
                    : "Files run solely on our independent server and are purged right after scoring, eliminating self-plagiarism risk."}
                </p>
              </div>
            </Card>

            {/* Tile 2: 5 cols — ~15s Pre-screen */}
            <Card className="flex flex-col justify-between p-6 sm:p-7 md:col-span-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <DetectScanIcon className="h-4 w-4" />
                  {zh ? "AI 風險預檢" : "AI PRE-SCREEN"}
                </span>
                <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  {zh ? "1 點 / 次" : "1 cr / scan"}
                </span>
              </div>
              <div className="mt-5">
                <p className="font-mono text-5xl font-semibold tabular-nums tracking-tight text-foreground">
                  ~15s
                </p>
                <p className="mt-2 text-base font-semibold text-foreground">
                  {zh ? "逐句高亮風險報告" : "Sentence-level highlight report"}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {zh
                    ? "支援 PDF / DOCX / TXT 或直接貼上文字，低至 HK$3.6–5.4 一次。"
                    : "Supports PDF, DOCX, TXT, or pasted text from HK$3.6–5.4 per scan."}
                </p>
              </div>
            </Card>

            {/* Tile 3: 5 cols — 3-8m Rewrite */}
            <Card className="flex flex-col justify-between p-6 sm:p-7 md:col-span-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <RewriteSparkIcon className="h-4 w-4" />
                  {zh ? "自動降 AI 改寫" : "AUTO REWRITER"}
                </span>
                <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  {zh ? "劃一 5 點" : "Flat 5 cr"}
                </span>
              </div>
              <div className="mt-5">
                <p className="inline-flex items-baseline gap-1 font-mono text-4xl font-semibold tabular-nums tracking-tight text-foreground sm:text-5xl">
                  3–8
                  <span className="text-lg font-normal text-muted-foreground">
                    min
                  </span>
                </p>
                <p className="mt-2 text-base font-semibold text-foreground">
                  {zh ? "保留 Word 排版、表格與引用" : "Preserves Word layout & citations"}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {zh
                    ? "不按字數跳錶加價，下載即可直接審閱提交。"
                    : "Flat per-paper pricing with zero per-word surprises."}
                </p>
              </div>
            </Card>

            {/* Tile 4: 7 cols — Auto-Refund Guarantee */}
            <Card className="flex flex-col justify-between border-primary/25 bg-gradient-to-br from-card via-card to-primary/[0.06] p-6 dark:border-primary/30 dark:to-primary/[0.12] sm:p-7 md:col-span-7">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <ShieldCheck className="h-4 w-4" />
                  {zh ? "同稿免費深度重試保障" : "FREE SAME-DRAFT RE-TUNE"}
                </span>
                <Clock3 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="mt-5">
                <p className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {zh
                    ? "未達 <20% 目標，同稿免費深度重試一次。"
                    : "Misses <20% after rewrite? 1 free deep re-tune."}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {zh
                    ? "系統執行自動改寫後，若仍未達 <20% 安全目標，可於結果頁一鍵免費深度重試同份稿件一次（0 點）；如遇系統異常則全額退回點數。"
                    : "If a rewrite misses <20%, unlock 1 free deep re-tune pass on the same draft (0 credits). System errors are automatically refunded in full."}
                </p>
              </div>
            </Card>
          </div>

          {/* Honest Boundary Disclaimer */}
          <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
            {zh
              ? "獨立校準研究與實測對照，非 Turnitin 官方背書。本平台提供本地校準風險估算與自動化英文潤飾，不保證任何第三方官方系統的最終分數。"
              : "Independent calibration benchmark, not endorsed by Turnitin. Outputs are local statistical estimates and do not guarantee third-party scores."}
          </p>
        </div>
      </section>

      {/* Act 6 — Clean Closing CTA */}
      <section className="bg-background">
        <div className="mx-auto w-full max-w-4xl px-6 py-20 text-center md:py-24">
          <h2 className="text-balance text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
            {zh ? "先以 1 點免費預檢，親自驗證。" : "Verify it yourself with 1 free credit."}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {zh
              ? "註冊即送 1 點；使用 .edu.hk 電郵認證再送 2 點。所有點數包一次買斷，不自動續費。"
              : "1 free credit on sign-up, plus 2 extra credits for .edu.hk emails. One-time packs, no subscriptions."}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="w-full rounded-full sm:w-auto">
              <Link href="/detector">
                {zh ? "免費開始預檢" : "Start Free Pre-screen"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="w-full rounded-full sm:w-auto"
            >
              <Link href="/rewriter">
                {zh ? "體驗自動改寫" : "Try Auto Rewriter"}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
