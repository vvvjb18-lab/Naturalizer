"use client";

import { Check, Lock, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

import { useSite } from "@/components/providers";
import { useInViewReveal } from "@/components/showcase/use-in-view";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type LockKey = "num" | "pct" | "apa" | "layout" | null;
type ViewMode = "split" | "scrub";

/**
 * Act 3 — Interactive Before / After Diff & Fact-Lock Inspector:
 * Supports both Split Side-by-Side view and 60fps Drag-Scrub slider (clip-path).
 * Hovering or clicking any Fact-Lock Pill illuminates the exact locked spans
 * simultaneously in BOTH Original and Rewritten drafts.
 */
export function DiffInspector() {
  const { locale } = useSite();
  const zh = locale === "zh";
  const { ref, visible } = useInViewReveal();

  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [scrubPos, setScrubPos] = useState(52);
  const [activeLock, setActiveLock] = useState<LockKey>("apa");

  const lockPills: { key: Exclude<LockKey, null>; zh: string; en: string }[] = [
    { key: "num", zh: "數字 412 鎖定", en: "Number 412 Locked" },
    { key: "pct", zh: "百分比 18.4% 鎖定", en: "18.4% Locked" },
    { key: "apa", zh: "APA 引用 (Leung, 2024) 鎖定", en: "APA (Leung, 2024) Locked" },
    { key: "layout", zh: "Word 排版保留", en: "Word Layout Kept" },
  ];

  const highlightSpan = (key: Exclude<LockKey, null>) =>
    cn(
      "rounded px-1 py-0.5 font-mono text-[13.5px] transition-all duration-200",
      activeLock === key
        ? "bg-primary/20 font-semibold text-primary ring-2 ring-primary/50"
        : activeLock
          ? "opacity-45"
          : "bg-primary/10 text-primary"
    );

  const dimProse = activeLock && activeLock !== "layout" ? "opacity-55 transition-opacity" : "transition-opacity";

  const renderOriginal = () => (
    <div
      className={cn(
        "h-full rounded-2xl border border-border/80 bg-card p-6",
        activeLock === "layout" && "ring-2 ring-primary/40"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-600 dark:text-rose-400">
          {zh ? "改寫前 · AI 原稿" : "BEFORE · RAW AI DRAFT"}
        </span>
        <span className="rounded-full bg-rose-500/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-rose-600 dark:text-rose-400">
          P(&lt;20%) 12%
        </span>
      </div>

      {activeLock === "layout" ? (
        <p className="mt-3 rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-[11px] text-primary">
          DOCX Style: Heading 2 · Body Text (12pt Times New Roman, 1.5x)
        </p>
      ) : null}

      <p className="mt-4 text-sm leading-[1.85] text-muted-foreground sm:text-[15px]">
        <span className={dimProse}>
          In the contemporary higher education landscape, it is imperative to delve into the nuanced interplay of automated drafting tools. Empirical findings from a survey of{" "}
        </span>
        <span className={highlightSpan("num")}>412</span>
        <span className={dimProse}>
          {" "}Hong Kong undergraduates demonstrated that{" "}
        </span>
        <span className={highlightSpan("pct")}>18.4%</span>
        <span className={dimProse}>
          {" "}experienced significant ambiguity regarding institutional disclosure policies{" "}
        </span>
        <span className={highlightSpan("apa")}>(Leung, 2024)</span>
        <span className={dimProse}>
          . Consequently, fostering transparent governance remains paramount.
        </span>
      </p>
    </div>
  );

  const renderRewritten = () => (
    <div
      className={cn(
        "h-full rounded-2xl border border-primary/25 bg-card p-6 dark:border-primary/35",
        activeLock === "layout" && "ring-2 ring-primary/60"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400">
          {zh ? "改寫後 · Naturalizer 輸出" : "AFTER · NATURALIZER OUTPUT"}
        </span>
        <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
          P(&lt;20%) 92%
        </span>
      </div>

      {activeLock === "layout" ? (
        <p className="mt-3 rounded-lg bg-emerald-500/12 px-2.5 py-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
          ✓ DOCX Style Preserved: Heading 2 · Body Text (12pt, 1.5x intact)
        </p>
      ) : null}

      <p className="mt-4 text-sm font-medium leading-[1.85] text-foreground sm:text-[15px]">
        <span className={dimProse}>
          Universities face practical questions about how automated drafting tools affect coursework assessment. A survey of{" "}
        </span>
        <span className={highlightSpan("num")}>412</span>
        <span className={dimProse}>
          {" "}Hong Kong undergraduates reported that{" "}
        </span>
        <span className={highlightSpan("pct")}>18.4%</span>
        <span className={dimProse}>
          {" "}were unsure how institutional disclosure rules applied{" "}
        </span>
        <span className={highlightSpan("apa")}>(Leung, 2024)</span>
        <span className={dimProse}>
          , underscoring the need for clearer faculty guidance.
        </span>
      </p>
    </div>
  );

  return (
    <section
      id="diff-inspector"
      className="scroll-mt-20 border-b border-border/60 bg-background"
    >
      <div
        ref={ref}
        className={cn(
          "mx-auto w-full max-w-6xl px-6 py-20 transition-all duration-700 ease-out md:py-24",
          visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        )}
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {zh ? "ACT 02 · 改寫對比與事實鎖定" : "ACT 02 · DIFF & FACT-LOCK INSPECTOR"}
            </p>
            <h2 className="mt-2.5 text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-4xl">
              {zh
                ? "降低 AI 風險，數據與引用一字不動。"
                : "Lower AI risk without touching a single number or citation."}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {zh
                ? "點擊下方鎖定標籤，即時對照改寫前後的原樣核對位置；亦可切換拉桿滑動比較。"
                : "Click any Fact-Lock pill below to illuminate preserved facts across both drafts, or scrub interactively."}
            </p>
          </div>

          {/* Split vs Scrub Mode Toggle */}
          <div className="inline-flex self-start rounded-full bg-muted/90 p-1 ring-1 ring-inset ring-border/70 dark:bg-white/[0.05] dark:ring-white/[0.08] lg:self-auto">
            {(
              [
                ["split", zh ? "並排對照" : "Split View"],
                ["scrub", zh ? "拉桿滑動" : "Scrub Slider"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-all",
                  viewMode === mode
                    ? "bg-card text-foreground shadow-[0_1px_3px_rgba(15,23,42,0.1)] dark:bg-white/[0.12]"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {mode === "scrub" ? (
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                ) : null}
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Fact-Lock Filter Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {lockPills.map((pill) => {
            const on = activeLock === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setActiveLock(on ? null : pill.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
                  on
                    ? "border-primary bg-primary text-primary-foreground shadow-[0_2px_10px_rgba(22,104,243,0.3)]"
                    : "border-border/80 bg-card text-foreground hover:border-primary/40"
                )}
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                {zh ? pill.zh : pill.en}
              </button>
            );
          })}
        </div>

        {/* Split or Scrub Interactive Stage */}
        <div className="mt-6">
          {viewMode === "split" ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {renderOriginal()}
              {renderRewritten()}
            </div>
          ) : (
            <div className="relative select-none overflow-hidden rounded-2xl">
              {/* Base layer: Rewritten */}
              <div className="w-full">{renderRewritten()}</div>

              {/* Clipped Overlay layer: Original */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ clipPath: `inset(0 ${100 - scrubPos}% 0 0)` }}
              >
                {renderOriginal()}
              </div>

              {/* Vertical Divider Handle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-primary shadow-[0_0_12px_rgba(22,104,243,0.7)]"
                style={{ left: `${scrubPos}%` }}
              >
                <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-primary/40 bg-card text-primary shadow-md">
                  <SlidersHorizontal className="h-4 w-4" />
                </div>
              </div>

              {/* Native Accessible Range Input */}
              <input
                type="range"
                min={10}
                max={90}
                value={scrubPos}
                onChange={(e) => setScrubPos(Number(e.target.value))}
                aria-label={zh ? "拖動比較改寫前後" : "Drag to compare before and after"}
                className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
              />
            </div>
          )}
        </div>

        {/* Verification Telemetry Footer Strip */}
        <Card className="mt-5 flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              {zh ? "事實與引用核對：3 / 3 完全一致" : "Fact & Citation Audit: 3 / 3 Exact"}
            </span>
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {zh ? "僅改高風險句段，安全段零改動" : "Only high-risk sentences revised"}
            </span>
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-primary">
            P(&lt;20%): 12% → 92%
          </span>
        </Card>
      </div>
    </section>
  );
}
