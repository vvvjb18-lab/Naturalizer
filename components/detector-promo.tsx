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
 * Flagship landing-page showcase for the AI Risk Pre-screen:
 * Explicitly owns our category positioning ("Pre-Submission Turnitin Radar,
 * NOT a Turnitin clone"), explains real Turnitin * (<20%) calibration,
 * contrasts roles cleanly, and previews sentence-level highlighting.
 */
export function DetectorPromo() {
  const { locale } = useSite();
  const zh = locale === "zh";

  const calibrationFacts = zh
    ? [
        {
          title: "對齊正品 Turnitin「* (<20%)」真實規則",
          body: "正品 Turnitin 在 AI 比例 1–19% 時會以星號 * 隱藏數值；我們直接按真實規則校準為 0%、<20% (*)、20–99% 三段機率，而不是隨便給一個虛無的「AI 分數」。",
        },
        {
          title: "以大量正品 Turnitin 實測報告標定",
          body: "結合獨立神經檢測主幹與語篇統計特徵，對照真實 Turnitin AI 報告分佈進行機率校準，並設高危否決護欄防止漏報。",
        },
        {
          title: "中立不強銷：安全時主動叫你不要改寫",
          body: "這不是為了硬推改寫而設的恐嚇工具。若判斷已落入安全區，報告會直接建議你放心交稿；50/50 邊界也會誠實標示不確定。",
        },
      ]
    : [
        {
          title: "Calibrated to Turnitin's real * (<20%) threshold",
          body: "Official Turnitin suppresses 1–19% scores as an asterisk (*). We calibrate directly to Turnitin's real 0%, <20% (*), and 20–99% bands instead of an arbitrary generic score.",
        },
        {
          title: "Benchmarked against real Turnitin AI reports",
          body: "Multi-signal neural backbones and stylometric features are calibrated against verified Turnitin AI report distributions, with high-risk guardrails to prevent false reassurance.",
        },
        {
          title: "Neutral, never hard-selling rewrites",
          body: "When your draft is already safe, our report actively advises you NOT to rewrite and submit directly. On 50/50 borderline drafts, we state uncertainty honestly.",
        },
      ];

  return (
    <section id="detector" className="border-b border-border/60 bg-background">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-24">
        {/* Section Header — Radical Transparency Positioning */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-3 py-1 text-xs font-medium text-primary shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
            <DetectScanIcon className="h-3.5 w-3.5" />
            {zh
              ? "TURNITIN 交稿前校準雷達 · 絕非冒充官方"
              : "PRE-SUBMISSION TURNITIN RADAR · NOT A CLONE"}
          </span>
          <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.14] tracking-[-0.028em] text-foreground sm:text-4xl">
            {zh
              ? "我們不是 Turnitin，而是對準正品 Turnitin 校準的「交稿前雷達」。"
              : "We are not Turnitin — we are a pre-submission radar calibrated to it."}
          </h2>
          <p className="mt-4 text-balance text-base leading-relaxed text-muted-foreground">
            {zh
              ? "我們不假冒官方報告、不碰任何第三方 Turnitin 帳號、絕不入庫。定位就像考前的模擬試與氣象雷達：在你交上學校系統前 15 秒逐句找出高風險段落，花幾蚊先排雷，而不是花 HK$45 盲測。"
              : "We never impersonate official Turnitin or touch third-party accounts. Like a mock exam before the real test, we surface sentence-level risk in 15 seconds with zero repository risk — so you never fly blind."}
          </p>
        </div>

        {/* Row 1: Two-Column Apple Bento (Calibration Facts + Honest Role Contrast) */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left 6 cols: How Calibration Works */}
          <Card className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                {zh ? "為什麼值得參考？" : "HOW CALIBRATION WORKS"}
              </p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
                {zh
                  ? "按正品 Turnitin 邏輯校準，講清楚每一句的風險"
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
                  {zh ? "免費試測 1 次（開戶送 1 點）" : "Try 1 Free Pre-screen"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <PrivacyShieldIcon className="h-3.5 w-3.5" />
                {zh ? "0 入庫 · 算完即刪" : "Zero-repo · Auto-deleted"}
              </span>
            </div>
          </Card>

          {/* Right 6 cols: Honest Positioning Contrast (Official Turnitin vs Naturalizer) */}
          <Card className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                  {zh ? "定位區分 · 不混淆、不掛羊頭" : "CLEAR ROLE SEPARATION"}
                </p>
              </div>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
                {zh
                  ? "不是 Turnitin 同級替代品，而是交稿前一步"
                  : "Not a Turnitin replacement — the step right before it"}
              </h3>

              <div className="mt-5 space-y-3.5">
                {/* Official Turnitin Box */}
                <div className="rounded-xl border border-border/80 bg-muted/40 p-4 dark:border-white/[0.06] dark:bg-white/[0.02]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {zh ? "正品 Turnitin（學校系統）" : "Official Turnitin (University)"}
                    </span>
                    <span className="rounded-full bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-border/70">
                      {zh ? "最終評核標準" : "Final authority"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {zh
                      ? "大學正式審查工具，無法被任何第三方替代。但市面代查每次約 HK$30–60，且來源不明的代查帳號存在入庫（變 100% 抄襲）風險，只適合定稿後用一次。"
                      : "Your university's official grading gate — irreplaceable. Third-party checks cost HK$30–60 each and unverified accounts risk repository indexing, so it's only for final checks."}
                  </p>
                </div>

                {/* Naturalizer Pre-screen Box */}
                <div className="rounded-xl border border-primary/25 bg-primary/[0.04] p-4 dark:border-primary/30 dark:bg-primary/[0.07]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {zh ? "Naturalizer AI 預檢器" : "Naturalizer AI Pre-screen"}
                    </span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                      {zh ? "交稿前校準雷達" : "Pre-submission radar"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {zh
                      ? "專為「草稿排雷 → 手改句子 → 複檢」設計：低至 HK$3.6–5.4／次、100% 零入庫、15 秒輸出逐句風險高亮，讓你自己手搓修改也能對症下藥。"
                      : "Built for iterative draft checks and manual editing: HK$3.6–5.4/scan, 100% zero-repo, 15s sentence-level highlights so you know exactly which lines to polish."}
                  </p>
                </div>
              </div>
            </div>

            {/* Mini Sentence-Highlight Preview Strip */}
            <div className="mt-5 rounded-xl border border-border/80 bg-background p-4 dark:border-white/[0.07]">
              <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span className="font-medium text-foreground">
                  {zh ? "實際報告逐句高亮示意" : "Sentence-level highlight preview"}
                </span>
                <span className="font-mono text-[10px]">
                  {zh ? "點擊句子查看原因" : "Click sentence to inspect"}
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
