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
 * Landing-page showcase for the AI Risk Pre-screen written in clean,
 * de-AI'd Hong Kong local tone — transparent about not being official Turnitin.
 */
export function DetectorPromo() {
  const { locale } = useSite();
  const zh = locale === "zh";

  const calibrationFacts = zh
    ? [
        {
          title: "跟足 Turnitin「* (<20%)」規則",
          body: "Turnitin 只要 AI 比例喺 1–19%，官方報告會顯示星號 *。我哋直接按 0%、<20% (*)、20–99% 同 100% 區間去估算，比普通「隨便畀個 AI 分」更貼近你真正交稿要睇嘅結果。",
        },
        {
          title: "對照真實 Turnitin 報告調整",
          body: "結合多個獨立模型同寫作特徵，對照大量真實 Turnitin 報告調整機率，並設雙重核對減少漏報。",
        },
        {
          title: "份稿安全會直接叫你唔使改",
          body: "唔會為咗 sell 改寫而嚇你。如果估算已經喺安全區，報告會直接建議你放心交；如果一半半，我哋會老實講明唔確定。",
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
              ? "我哋唔係學校部 Turnitin，係你交 Paper 前嘅預檢工具。"
              : "We are not official Turnitin — we are your pre-submission check."}
          </h2>
          <p className="mt-4 text-balance text-base leading-relaxed text-muted-foreground">
            {zh
              ? "唔會冒充官方報告，亦唔會用第三方 Turnitin 帳號幫你查。當佢係模擬試就好：交上學校系統前 15 秒先睇清邊句高風險、零入庫風險，唔使次次花 HK$45 盲查。"
              : "No impersonation and no third-party Turnitin accounts. Think of it as a mock test before submitting: spot risky sentences in 15 seconds with zero repository risk."}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left 6 cols */}
          <Card className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                {zh ? "點解有參考價值？" : "HOW CALIBRATION WORKS"}
              </p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
                {zh
                  ? "跟足 Turnitin「* (<20%)」規則估算，逐句講清邊度出事"
                  : "Aligned to real Turnitin mechanics, sentence by sentence"}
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
                  {zh ? "免費試 Check 1 次（開戶送 1 點）" : "Try 1 Free Pre-screen"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <PrivacyShieldIcon className="h-3.5 w-3.5" />
                {zh ? "零入庫 · 算完即刪" : "Zero-repo · Auto-deleted"}
              </span>
            </div>
          </Card>

          {/* Right 6 cols */}
          <Card className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-6">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                {zh ? "兩樣嘢點分？" : "CLEAR ROLE SEPARATION"}
              </p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
                {zh
                  ? "唔同角色：一個係最終關卡，一個係交之前執漏"
                  : "Different roles: final grading gate vs. pre-check"}
              </h3>

              <div className="mt-5 space-y-3.5">
                <div className="rounded-xl border border-border/80 bg-muted/40 p-4 dark:border-white/[0.06] dark:bg-white/[0.02]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {zh ? "正品 Turnitin（學校系統）" : "Official Turnitin (University)"}
                    </span>
                    <span className="rounded-full bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-border/70">
                      {zh ? "學校最終標準" : "Final authority"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {zh
                      ? "大學正式批改系統，無嘢代替到。不過坊間代查一次要 HK$30–60，來源唔明嘅帳號仲有機會入庫變 100% 抄襲，通常只會定稿後查一次。"
                      : "Your university's official grading gate — irreplaceable. Third-party checks cost HK$30–60 each and unverified accounts risk repository indexing, so it's only for final checks."}
                  </p>
                </div>

                <div className="rounded-xl border border-primary/25 bg-primary/[0.04] p-4 dark:border-primary/30 dark:bg-primary/[0.07]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {zh ? "Naturalizer AI 預檢器" : "Naturalizer AI Pre-screen"}
                    </span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                      {zh ? "交稿前預檢" : "Pre-submission check"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {zh
                      ? "專為寫稿期間反覆 Check 同自己手改而設：平均 HK$3.6–5.4 一次、零入庫、約 15 秒逐句高亮，改完即刻可以再測。"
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
                  {zh ? "撳句子睇原因" : "Click sentence to inspect"}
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
