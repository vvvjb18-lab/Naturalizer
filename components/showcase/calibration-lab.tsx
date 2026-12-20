"use client";

import { CheckCircle2, Expand, ShieldCheck, X } from "lucide-react";
import { useState } from "react";

import { useSite } from "@/components/providers";
import {
  useAnimatedNumber,
  useInViewReveal,
} from "@/components/showcase/use-in-view";
import { Card } from "@/components/ui/card";
import { CALIBRATION_CASES } from "@/lib/showcase-copy";
import { cn } from "@/lib/utils";

/**
 * Act 2 — Interactive Turnitin * (<20%) Calibration Lab:
 * Switch between 3 real benchmark cases (Human 0%, AI Draft 100%, After Rewrite *% <20%)
 * and inspect Naturalizer's calibrated 3-band gauge alongside authentic anonymized
 * official Turnitin AI Writing Overview report crops.
 */
export function CalibrationLab() {
  const { locale } = useSite();
  const zh = locale === "zh";
  const { ref, visible } = useInViewReveal();

  const [caseIdx, setCaseIdx] = useState(2); // Default to "Naturalizer 改寫後" (*% <20%)
  const [selectedSent, setSelectedSent] = useState<number>(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const active = CALIBRATION_CASES[caseIdx]!;
  const animSafe = useAnimatedNumber(active.pSafe);
  const animMid = useAnimatedNumber(active.pMid);
  const animHigh = useAnimatedNumber(active.pHigh);

  const inspected = active.sentences[selectedSent] ?? active.sentences[0]!;

  return (
    <section
      id="calibration-lab"
      className="scroll-mt-20 border-b border-border/60 bg-background"
    >
      <div
        ref={ref}
        className={cn(
          "mx-auto w-full max-w-6xl px-6 py-20 transition-all duration-700 ease-out md:py-24",
          visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        )}
      >
        {/* Header + 3-Case Apple Segmented Control */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {zh ? "ACT 01 · AI 預檢校準實驗室" : "ACT 01 · TURNITIN CALIBRATION LAB"}
            </p>
            <h2 className="mt-2.5 text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-4xl">
              {zh
                ? "三種真實案例，直接對照官方 Turnitin 報告。"
                : "Three benchmark cases, side by side with official Turnitin reports."}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {zh
                ? "切換不同稿件，觀察 Naturalizer 三區間機率與逐句高亮如何對應官方 Turnitin 的 0%、*% (<20%) 與 100% 判定結果。"
                : "Switch between essays to see how our calibrated 3-band model aligns with Turnitin's real 0%, *% (<20%), and 100% outputs."}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={zh ? "切換實測案例" : "Switch benchmark case"}
            className="inline-flex self-start rounded-full bg-muted/90 p-1 ring-1 ring-inset ring-border/70 dark:bg-white/[0.05] dark:ring-white/[0.08] lg:self-auto"
          >
            {CALIBRATION_CASES.map((item, idx) => (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={caseIdx === idx}
                onClick={() => {
                  setCaseIdx(idx);
                  setSelectedSent(0);
                }}
                className={cn(
                  "rounded-full px-3.5 py-2 text-xs font-medium transition-all duration-150",
                  caseIdx === idx
                    ? "bg-card text-foreground shadow-[0_1px_3px_rgba(15,23,42,0.1)] dark:bg-white/[0.12]"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {zh ? item.tabZh : item.tabEn}
              </button>
            ))}
          </div>
        </div>

        {/* Split Interactive Stage: Left 7 cols (Naturalizer) + Right 5 cols (Official Turnitin Crop) */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Naturalizer Calibrated Output */}
          <Card className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                  {zh ? "Naturalizer 校準預檢輸出" : "NATURALIZER CALIBRATED OUTPUT"}
                </span>
                <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                  {zh ? "耗時 ~14 秒 · 零入庫" : "~14s · Zero-repo"}
                </span>
              </div>

              <p className="mt-3 text-base font-semibold tracking-tight text-foreground">
                {zh ? active.verdictZh : active.verdictEn}
              </p>

              {/* Animated 3-Band Stacked Probability Bar */}
              <div className="mt-5">
                <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-emerald-500 transition-[width] duration-700 ease-out"
                    style={{ width: `${active.pSafe}%` }}
                  />
                  <div
                    className="h-full bg-amber-400 transition-[width] duration-700 ease-out"
                    style={{ width: `${active.pMid}%` }}
                  />
                  <div
                    className="h-full bg-rose-500 transition-[width] duration-700 ease-out"
                    style={{ width: `${active.pHigh}%` }}
                  />
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-xl border border-border/70 bg-background/70 px-3 py-2">
                    <p className="text-[11px] text-muted-foreground">
                      {zh ? "<20% 安全區" : "<20% Safe"}
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {animSafe}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-background/70 px-3 py-2">
                    <p className="text-[11px] text-muted-foreground">
                      {zh ? "20–79% 邊界" : "20–79% Border"}
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                      {animMid}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-background/70 px-3 py-2">
                    <p className="text-[11px] text-muted-foreground">
                      {zh ? "80–100% 高危" : "80–100% High"}
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                      {animHigh}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive Sentence-Level Highlights */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {zh ? "逐句風險高亮（點擊句子檢視判定依據）" : "Interactive Sentence Highlights (click to inspect)"}
                  </span>
                </div>

                <div className="mt-2.5 rounded-xl border border-border/80 bg-background p-4 text-sm leading-[1.85] text-foreground/90">
                  {active.sentences.map((s, idx) => {
                    const isSelected = selectedSent === idx;
                    const tone =
                      s.band === "high"
                        ? "bg-rose-500/18 hover:bg-rose-500/25"
                        : s.band === "mid"
                          ? "bg-amber-500/18 hover:bg-amber-500/25"
                          : "hover:bg-emerald-500/10";
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedSent(idx)}
                        className={cn(
                          "mr-1 inline rounded px-1 py-0.5 text-left transition-all",
                          tone,
                          isSelected && "ring-2 ring-primary/60"
                        )}
                      >
                        {s.text}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Sentence Inspector */}
                <div className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-border/70 bg-muted/40 px-4 py-3 text-xs">
                  <div>
                    <span className="font-semibold text-foreground">
                      {zh ? `第 ${selectedSent + 1} 句分析：` : `Sentence ${selectedSent + 1}: `}
                    </span>
                    <span className="text-muted-foreground">
                      {zh ? inspected.reasonZh : inspected.reasonEn}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-card px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-foreground ring-1 ring-border">
                    AI {inspected.prob}%
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Right: Real Anonymized Official Turnitin Benchmark Report */}
          <Card className="flex flex-col justify-between overflow-hidden p-6 sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {zh ? "官方 Turnitin 實測對照" : "OFFICIAL TURNITIN BENCHMARK"}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold",
                    active.turnitinTone === "emerald"
                      ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                      : active.turnitinTone === "amber"
                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  )}
                >
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  {active.turnitinLabel}
                </span>
              </div>

              {/* Authentic Anonymized Turnitin Report Screenshot Frame */}
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="group relative mt-4 block w-full overflow-hidden rounded-2xl border border-border/90 bg-white p-2 text-left shadow-[0_4px_18px_-8px_rgba(15,23,42,0.12)] transition-all hover:border-primary/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <img
                  src={active.screenshotSrc}
                  alt={`Anonymized Turnitin AI report showing ${active.turnitinLabel}`}
                  className="h-auto w-full rounded-xl object-contain"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur transition-transform group-hover:scale-105">
                  <Expand className="h-3 w-3" aria-hidden="true" />
                  {zh ? "點擊放大" : "Zoom"}
                </span>
              </button>

              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                {zh ? active.turnitinExplainZh : active.turnitinExplainEn}
              </p>
            </div>

            {/* Legal & Trademark Attribution Footer */}
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-border/70 bg-muted/35 p-3 text-[11px] leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>
                {zh
                  ? "實測對照樣本：以內部測試稿件於真實 Turnitin AI 報告核對校準（已去識別化）。Turnitin® 為 Turnitin, LLC 註冊商標，本站與其無官方關聯。"
                  : "Anonymized benchmark from internal test essays verified on real Turnitin AI reports. Turnitin® is a registered trademark of Turnitin, LLC; Naturalizer is independent."}
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* Lightbox Modal for Zooming Real Turnitin Crop */}
      {zoomOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-white p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label={zh ? "關閉" : "Close"}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={active.screenshotSrc}
              alt={`Turnitin AI report ${active.turnitinLabel}`}
              className="h-auto w-full rounded-xl"
            />
            <p className="mt-2 px-2 pb-1 text-center text-xs text-slate-600">
              {zh
                ? `去識別化實測樣本（${active.turnitinLabel}）· 僅作校準對照用途`
                : `Anonymized benchmark sample (${active.turnitinLabel})`}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
