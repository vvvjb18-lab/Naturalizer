"use client";

import Link from "next/link";
import { ArrowRight, Check, Scale } from "lucide-react";

import {
  DetectScanIcon,
  PrivacyShieldIcon,
} from "@/components/brand-icons";
import { useSite } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * Landing-page showcase for the AI Risk Pre-screen written in polished
 * Hong Kong modern written Chinese (Apple HK / Mox Bank / HSBC HK register).
 */
export function DetectorPromo() {
  const { locale } = useSite();
  const zh = locale === "zh";

  const calibrationFacts = zh
    ? [
        {
          title: "依據 Turnitin「* (<20%)」判定規則",
          body: "Turnitin 官方報告會將 1–19% 的 AI 比例顯示為星號 (*)。系統直接按 0%、<20% (*)、20–99% 及 100% 區間估算機率，比單一任意分數更貼近實際提交時的結果參考。",
        },
        {
          title: "對照真實 Turnitin 報告數據校準",
          body: "結合多組獨立模型與寫作特徵，對照真實 Turnitin 報告分佈進行校準，並設雙重核對機制降低漏報機會。",
        },
        {
          title: "低風險稿件直接建議無須改寫",
          body: "系統以客觀評估為準。如稿件已處於安全區間，報告會直接建議無須改寫並可安心提交；如屬邊界案例，亦會如實標示不確定性。",
        },
      ]
    : [
        {
          title: "Calibrated to Turnitin's real * (<20%) threshold",
          body: "Official Turnitin suppresses 1–19% scores as an asterisk (*). We calibrate directly to Turnitin's real 0%, <20% (*), and 20–99% bands instead of an arbitrary generic score.",
        },
        {
          title: "Benchmarked against real Turnitin AI reports",
          body: "Multi-signal neural backbones and stylometric features are calibrated against verified Turnitin AI report distributions, with dual checks to reduce misses.",
        },
        {
          title: "Neutral, never hard-selling rewrites",
          body: "When your draft is already safe, our report actively advises you NOT to rewrite and submit directly. On 50/50 borderline drafts, we state uncertainty honestly.",
        },
      ];

  return (
    <section id="detector" className="border-b border-border/60 bg-background">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-24">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-3 py-1 text-xs font-medium text-primary shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
            <DetectScanIcon className="h-3.5 w-3.5" />
            {zh
              ? "交稿前 AI 預檢 · 獨立參考工具"
              : "PRE-SUBMISSION RADAR · INDEPENDENT TOOL"}
          </span>
          <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.14] tracking-[-0.028em] text-foreground sm:text-4xl">
            {zh
              ? "交稿前 15 秒，找出高風險句子。"
              : "Spot risky sentences in 15 seconds."}
          </h2>
          <p className="mt-4 text-balance text-base leading-relaxed text-muted-foreground">
            {zh
              ? "零入庫、不借用第三方 Turnitin 帳號，直接按官方 * (<20%) 規則估算風險。"
              : "Zero-repo, no third-party Turnitin accounts — calibrated to official * (<20%) rules."}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left 6 cols */}
          <Card className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                {zh ? "校準原理" : "HOW CALIBRATION WORKS"}
              </p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
                {zh
                  ? "依據 Turnitin 規則，逐句標示風險"
                  : "Sentence-level Turnitin risk bands"}
              </h3>

              <ul className="mt-6 space-y-5">
                {calibrationFacts.map((fact) => (
                  <li key={fact.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {fact.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {fact.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-border/70 pt-5 dark:border-white/[0.06]">
              <Button asChild className="rounded-full">
                <Link href="/detector">
                  {zh ? "免費試用 1 次預檢（註冊送 1 點）" : "Try 1 Free Pre-screen"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <Link href="/showcase">
                  {zh ? "互動實測與報告對照" : "Interactive Proof"}
                </Link>
              </Button>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <PrivacyShieldIcon className="h-3.5 w-3.5" />
                {zh ? "零入庫 · 處理完畢自動刪除" : "Zero-repo · Auto-deleted"}
              </span>
            </div>
          </Card>

          {/* Right 6 cols */}
          <Card className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-6">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                {zh ? "工具定位" : "CLEAR ROLE SEPARATION"}
              </p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
                {zh
                  ? "學校負責評核，我們負責提交前預檢"
                  : "Grading gate vs. pre-submission check"}
              </h3>

              <div className="mt-5 space-y-3.5">
                <div className="rounded-xl border border-border/80 bg-muted/40 p-4 dark:border-white/[0.06] dark:bg-white/[0.02]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {zh ? "官方 Turnitin（學校系統）" : "Official Turnitin (University)"}
                    </span>
                    <span className="rounded-full bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-border/70">
                      {zh ? "學校最終標準" : "Final authority"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {zh
                      ? "大學正式評核系統，無可取代。坊間代查單次收費約 HK$30–60，且來源不明的帳號有存檔入庫風險，一般僅適合於定稿後作最後查驗。"
                      : "Your university's official grading gate — irreplaceable. Third-party checks cost HK$30–60 each and unverified accounts risk repository indexing, so it's only for final checks."}
                  </p>
                </div>

                <div className="rounded-xl border border-primary/25 bg-primary/[0.04] p-4 dark:border-primary/30 dark:bg-primary/[0.07]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {zh ? "Naturalizer AI 預檢器" : "Naturalizer AI Pre-screen"}
                    </span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                      {zh ? "提交前預檢" : "Pre-submission check"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {zh
                      ? "專為寫作期間反覆檢查與自行修改而設：每次平均 HK$3.6–5.4、零入庫，約 15 秒輸出逐句高亮報告，修改後可即時複檢。"
                      : "Built for iterative draft checks and manual editing: HK$3.6–5.4/scan, 100% zero-repo, 15s sentence-level highlights so you know exactly which lines to polish."}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-border/80 bg-background p-4 dark:border-white/[0.07]">
              <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span className="font-medium text-foreground">
                  {zh ? "報告逐句高亮示意" : "Sentence-level highlight preview"}
                </span>
                <span className="font-mono text-[10px]">
                  {zh ? "點擊句子檢視原因" : "Click sentence to inspect"}
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-foreground/90">
                <span>
                  A 2024 survey of 412 Hong Kong undergraduates examined attitudes toward automated writing feedback (Leung, 2024).{" "}
                </span>
                <span className="rounded bg-amber-500/20 px-1 py-0.5 text-foreground">
                  While students welcomed structural clarity, concerns persisted over authorship.
                </span>{" "}
                <span className="rounded bg-rose-500/20 px-1 py-0.5 text-foreground">
                  Moreover, it is imperative to delve into the nuanced interplay between innovation and integrity.
                </span>
              </p>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
