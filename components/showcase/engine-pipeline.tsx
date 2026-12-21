"use client";

import { Check, Cpu, Pause, Play, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { useSite } from "@/components/providers";
import {
  useInViewReveal,
  usePrefersReducedMotion,
} from "@/components/showcase/use-in-view";
import { PIPELINE_STAGES } from "@/lib/showcase-copy";
import { cn } from "@/lib/utils";

/**
 * Act 4 — 5-Stage Automated Engine Visualizer (Apple Silicon / Linear style):
 * Left clickable 5-step vertical rail + Right sticky obsidian telemetry display
 * that morphs its live micro-visual for each stage.
 */
export function EnginePipeline() {
  const { locale } = useSite();
  const zh = locale === "zh";
  const reducedMotion = usePrefersReducedMotion();
  const { ref, visible } = useInViewReveal();

  const [step, setStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay || reducedMotion) return;
    const id = setInterval(() => {
      setStep((s) => (s + 1) % PIPELINE_STAGES.length);
    }, 4200);
    return () => clearInterval(id);
  }, [autoPlay, reducedMotion]);

  const current = PIPELINE_STAGES[step]!;

  return (
    <section
      id="engine-pipeline"
      className="scroll-mt-20 border-b border-border/60 bg-background"
    >
      <div
        ref={ref}
        className={cn(
          "mx-auto w-full max-w-6xl px-6 py-20 transition-all duration-700 ease-out md:py-24",
          visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
        )}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {zh ? "ACT 03 · 五階段自動引擎" : "ACT 03 · 5-STAGE ENGINE"}
            </p>
            <h2 className="mt-2.5 text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-4xl">
              {zh
                ? "五道工序自動協作，絕非廉價同義詞替換。"
                : "Five automated stages — never a cheap synonym spinner."}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="inline-flex self-start items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:self-auto"
          >
            {autoPlay ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                {zh ? "暫停輪播" : "Pause"}
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {zh ? "自動演示" : "Auto-play"}
              </>
            )}
          </button>
        </div>

        {/* Mobile horizontal pill tabs */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2 lg:hidden">
          {PIPELINE_STAGES.map((st, idx) => (
            <button
              key={st.num}
              type="button"
              onClick={() => {
                setStep(idx);
                setAutoPlay(false);
              }}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium transition-colors",
                step === idx
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground"
              )}
            >
              {st.num} · {zh ? st.titleZh : st.titleEn}
            </button>
          ))}
        </div>

        {/* Desktop Split Showcase */}
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:mt-10 lg:grid-cols-12">
          {/* Left 5 cols: 5-step clickable rail */}
          <div className="hidden space-y-2.5 lg:col-span-5 lg:block">
            {PIPELINE_STAGES.map((st, idx) => {
              const active = step === idx;
              return (
                <button
                  key={st.num}
                  type="button"
                  onClick={() => {
                    setStep(idx);
                    setAutoPlay(false);
                  }}
                  className={cn(
                    "w-full rounded-2xl border p-4 text-left transition-all duration-200",
                    active
                      ? "border-primary/40 bg-card shadow-[0_6px_22px_-10px_rgba(22,104,243,0.22)] dark:border-primary/45"
                      : "border-border/70 bg-card/50 opacity-75 hover:opacity-100"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2.5">
                      <span
                        className={cn(
                          "flex h-6 w-6 items-center justify-center rounded-lg font-mono text-[11px] font-semibold",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {st.num}
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {zh ? st.titleZh : st.titleEn}
                      </span>
                    </span>
                  </div>
                  {active ? (
                    <p className="mt-2.5 pl-8.5 text-xs leading-relaxed text-muted-foreground">
                      {zh ? st.descZh : st.descEn}
                    </p>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Right 7 cols: Sticky Obsidian Telemetry Stage */}
          <div className="overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0B0F18] p-6 text-slate-100 shadow-[0_24px_64px_-24px_rgba(15,23,42,0.5)] sm:p-8 lg:sticky lg:top-24 lg:col-span-7">
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <span className="inline-flex items-center gap-2 font-mono text-xs text-sky-300">
                <Cpu className="h-4 w-4" aria-hidden="true" />
                STAGE {current.num} / 05
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-0.5 text-[11px] text-slate-300">
                {zh ? current.metricZh : current.metricEn}
              </span>
            </div>

            <div className="mt-6">
              <h3 className="text-xl font-semibold tracking-tight text-white">
                {zh ? current.titleZh : current.titleEn}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {zh ? current.descZh : current.descEn}
              </p>
            </div>

            {/* Stage-Specific Live Visual Telemetry */}
            <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
              {step === 0 ? (
                <div className="space-y-2.5 font-mono text-xs">
                  <div className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-2 text-slate-400">
                    <span>[Heading 1] 1. Introduction</span>
                    <span className="text-emerald-400">LOCKED</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-sky-200">
                    <span>[Body P1–P6] Empirical Analysis</span>
                    <span>QUEUED</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-2 text-slate-400">
                    <span>[Table 1 &amp; References] APA 7th</span>
                    <span className="text-emerald-400">LOCKED</span>
                  </div>
                </div>
              ) : null}

              {step === 1 ? (
                <div className="space-y-3">
                  {[
                    ["Paragraph 1", 12, "bg-emerald-500", zh ? "安全 · 跳過" : "Safe · Skip"],
                    ["Paragraph 2", 89, "bg-rose-500", zh ? "高危 · 鎖定改寫" : "High · Target"],
                    ["Paragraph 3", 76, "bg-amber-400", zh ? "警戒 · 鎖定改寫" : "Mid · Target"],
                  ].map(([name, pct, color, status]) => (
                    <div key={String(name)} className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="font-mono text-slate-300">{name}</span>
                        <span className="text-slate-400">{status}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={cn("h-full rounded-full", String(color))}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {step === 2 ? (
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {[
                    { k: "Candidate A", p: "P(<20%) 64%", picked: false },
                    { k: "Candidate B", p: "P(<20%) 91%", picked: true },
                    { k: "Candidate C", p: "P(<20%) 78%", picked: false },
                  ].map((c) => (
                    <div
                      key={c.k}
                      className={cn(
                        "rounded-xl border p-3 text-xs",
                        c.picked
                          ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-100"
                          : "border-white/10 bg-white/[0.03] text-slate-400"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-semibold">{c.k}</span>
                        {c.picked ? (
                          <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                        ) : null}
                      </div>
                      <p className="mt-2 font-mono text-sm font-semibold tabular-nums">
                        {c.p}
                      </p>
                      <p className="mt-1 text-[10px] opacity-80">
                        {c.picked
                          ? zh
                            ? "最佳候選 · 已選用"
                            : "Selected best"
                          : zh
                            ? "已淘汰"
                            : "Discarded"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}

              {step === 3 ? (
                <div className="space-y-2.5 text-xs">
                  <p className="text-slate-400 line-through">
                    The data shows that students kinda struggled with unclear rules.
                  </p>
                  <p className="font-medium text-emerald-200">
                    The data indicate that students struggled with ambiguous disclosure guidelines.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1 font-mono text-[10px] text-sky-300">
                    <span className="rounded bg-sky-500/15 px-2 py-0.5">
                      Academic Register ✓
                    </span>
                    <span className="rounded bg-sky-500/15 px-2 py-0.5">
                      Zero Risk Rebound ✓
                    </span>
                  </div>
                </div>
              ) : null}

              {step === 4 ? (
                <div className="space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-emerald-200">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <Check className="h-4 w-4" />
                      {zh
                        ? "數字 / 百分比 / APA 引用 100% 核對通過"
                        : "Numbers / Percentages / APA 100% Verified"}
                    </span>
                    <span className="font-mono font-semibold">PASS</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <span>
                      {zh
                        ? "若改寫後未達 <20% 安全目標，可一鍵免費深度重試同稿一次（0 點）。"
                        : "If a rewrite misses <20%, run 1 free deep re-tune on the same draft (0 credits)."}
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
