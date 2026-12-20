"use client";

import { ArrowRight, CheckCircle2, Lock, Pause, Play, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import {
  DetectScanIcon,
  RewriteSparkIcon,
} from "@/components/brand-icons";
import { useSite } from "@/components/providers";
import { usePrefersReducedMotion } from "@/components/showcase/use-in-view";
import { cn } from "@/lib/utils";

type Phase = 0 | 1 | 2; // 0: Scan, 1: Refine, 2: Verified

/**
 * Act 1 — Apple Keynote-style Hero with a live 3-phase interactive document stage:
 * Scan beam -> Fact-Locked Academic Refinement -> Verified <20% (*) status.
 */
export function HeroStage() {
  const { locale } = useSite();
  const zh = locale === "zh";
  const reducedMotion = usePrefersReducedMotion();

  const [phase, setPhase] = useState<Phase>(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || paused) return;
    const timer = setInterval(() => {
      setPhase((prev) => ((prev + 1) % 3) as Phase);
    }, 2600);
    return () => clearInterval(timer);
  }, [paused, reducedMotion]);

  const jumpLinks = [
    { href: "#calibration-lab", label: zh ? "Turnitin 校準實測" : "Turnitin Lab" },
    { href: "#diff-inspector", label: zh ? "改寫對比與事實鎖定" : "Before / After Diff" },
    { href: "#engine-pipeline", label: zh ? "五階段自動引擎" : "5-Stage Engine" },
    { href: "#bento-specs", label: zh ? "規格與保障" : "Specs & Guarantee" },
  ];

  const phaseMeta = [
    {
      labelZh: "01 掃描風險句段",
      labelEn: "01 Scanning Sentences",
      badgeZh: "預估高風險 · P(<20%) 11%",
      badgeEn: "High Risk · P(<20%) 11%",
      tone: "border-rose-500/30 bg-rose-500/15 text-rose-300",
    },
    {
      labelZh: "02 鎖定事實並局部改寫",
      labelEn: "02 Locking Facts & Rewriting",
      badgeZh: "數字與 APA 引用已鎖定",
      badgeEn: "Data & APA Citations Locked",
      tone: "border-sky-400/30 bg-sky-500/15 text-sky-300",
    },
    {
      labelZh: "03 獨立複查通過",
      labelEn: "03 Independently Verified",
      badgeZh: "安全區間 · P(<20%) 91%",
      badgeEn: "Safe Band · P(<20%) 91%",
      tone: "border-emerald-400/30 bg-emerald-500/15 text-emerald-300",
    },
  ][phase]!;

  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-background">
      <div className="mx-auto w-full max-w-6xl px-6 pb-20 pt-14 md:pb-24 md:pt-20">
        {/* Centered Keynote Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-3.5 py-1.5 text-xs font-medium text-primary shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
            <RewriteSparkIcon className="h-3.5 w-3.5" />
            {zh ? "實測驗證 · 預檢與改寫引擎" : "LIVE PROOF · DETECTOR & REWRITER"}
          </span>

          <h1 className="mt-5 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.036em] text-foreground sm:text-6xl md:text-[4rem]">
            {zh ? "看清風險邊界，" : "See the exact risk."}
            <span className="mt-1.5 block bg-gradient-to-r from-foreground/85 via-primary to-[hsl(var(--brand-indigo))] bg-clip-text text-transparent dark:from-white dark:via-primary dark:to-[hsl(var(--brand-cyan))]">
              {zh ? "再讓稿件自然過關。" : "Refine with precision."}
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
            {zh
              ? "以真實 Turnitin 報告校準預檢模型，配合五階段自動改寫與事實鎖定，全程零入庫。"
              : "Calibrated against real Turnitin AI reports, paired with 5-stage academic rewriting and fact locking."}
          </p>

          {/* Anchor Jump Pills */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
            {jumpLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-primary/35 hover:text-foreground dark:border-white/[0.08]"
              >
                {item.label}
                <ArrowRight className="h-3 w-3 opacity-60" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        {/* Obsidian Glass Live Document Stage (Apple Keynote Hardware Frame) */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative mx-auto mt-12 max-w-4xl overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0B0F18] text-slate-100 shadow-[0_28px_80px_-24px_rgba(15,23,42,0.45)]"
        >
          {/* Top macOS Window Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-white/[0.03] px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-primary/70" />
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300">
                <DetectScanIcon className="h-3.5 w-3.5" />
                academic_draft_final.docx
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium tabular-nums transition-all duration-500",
                  phaseMeta.tone
                )}
              >
                {phase === 2 ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : phase === 1 ? (
                  <Lock className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                )}
                {zh ? phaseMeta.badgeZh : phaseMeta.badgeEn}
              </span>

              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play animation" : "Pause animation"}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                {paused ? (
                  <Play className="h-3 w-3" />
                ) : (
                  <Pause className="h-3 w-3" />
                )}
              </button>
            </div>
          </div>

          {/* Interactive Document Canvas */}
          <div className="relative px-6 py-8 sm:px-10 sm:py-10">
            {/* Optical Scan Beam during Phase 0 */}
            {phase === 0 && !reducedMotion ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden"
              >
                <div className="animate-scan-sweep h-16 w-full bg-gradient-to-b from-transparent via-sky-400/20 to-transparent border-b border-sky-400/50" />
              </div>
            ) : null}

            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              {zh ? "2.3 實證討論段落（即時演示）" : "2.3 EMPIRICAL DISCUSSION (LIVE DEMO)"}
            </p>

            <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-slate-200 sm:text-[16.5px] sm:leading-[1.8]">
              <p>
                {phase === 0 ? (
                  <span className="rounded-md bg-rose-500/20 px-1.5 py-0.5 text-rose-100 ring-1 ring-rose-400/30 transition-all duration-500">
                    Moreover, it is imperative to delve into the nuanced interplay between automated feedback and academic integrity.
                  </span>
                ) : (
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 transition-all duration-500",
                      phase === 1
                        ? "bg-sky-500/20 text-sky-100 ring-1 ring-sky-400/35"
                        : "bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-400/25"
                    )}
                  >
                    Universities now examine how automated feedback tools interact with assessment integrity.
                  </span>
                )}{" "}
                <span>
                  A 2024 survey of{" "}
                  <span
                    className={cn(
                      "rounded px-1 py-0.5 font-mono text-[14px] transition-all duration-500",
                      phase >= 1
                        ? "bg-primary/25 text-sky-200 ring-1 ring-primary/60"
                        : "text-white"
                    )}
                  >
                    412
                  </span>{" "}
                  Hong Kong undergraduates found that{" "}
                  <span
                    className={cn(
                      "rounded px-1 py-0.5 font-mono text-[14px] transition-all duration-500",
                      phase >= 1
                        ? "bg-primary/25 text-sky-200 ring-1 ring-primary/60"
                        : "text-white"
                    )}
                  >
                    18.4%
                  </span>{" "}
                  reported uncertainty over disclosure rules{" "}
                  <span
                    className={cn(
                      "rounded px-1 py-0.5 transition-all duration-500",
                      phase >= 1
                        ? "bg-primary/25 text-sky-200 ring-1 ring-primary/60"
                        : "text-white"
                    )}
                  >
                    (Leung, 2024)
                  </span>
                  .
                </span>
              </p>
            </div>

            {/* Bottom Interactive Phase Switcher */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
              <div className="flex flex-wrap items-center gap-2">
                {([0, 1, 2] as const).map((idx) => {
                  const labels = zh
                    ? ["01 風險掃描", "02 鎖定改寫", "03 複查通過"]
                    : ["01 Scan", "02 Rewrite", "03 Verified"];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setPhase(idx);
                        setPaused(true);
                      }}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-medium transition-all",
                        phase === idx
                          ? "bg-white text-slate-950 shadow-sm"
                          : "bg-white/[0.06] text-slate-400 hover:bg-white/[0.1] hover:text-white"
                      )}
                    >
                      {labels[idx]}
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-[11px] text-slate-400">
                {phase === 2
                  ? zh
                    ? "Turnitin 實測參考：*% (<20%)"
                    : "Turnitin benchmark: *% (<20%)"
                  : zh
                    ? "數字 412 · 18.4% · APA 引用原樣鎖定"
                    : "412 · 18.4% · APA citation locked"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
