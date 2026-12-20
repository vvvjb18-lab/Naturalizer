"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  Info,
  Printer,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  detectorBandLabel,
  formatProbability,
  type DetectorResult,
  type DetectorSentence,
} from "@/lib/detector";
import { cn } from "@/lib/utils";

export type RiskTier = "safe" | "borderline" | "high";

export function classifyRiskTier(result: DetectorResult): RiskTier {
  if (
    result.p_turnitin_100 >= 0.3 ||
    result.p_turnitin_lt20 < 0.35 ||
    result.xlmr_veto
  ) {
    return "high";
  }
  if (result.p_turnitin_lt20 >= 0.65 && result.p_turnitin_100 < 0.15) {
    return "safe";
  }
  return "borderline";
}

function normalizeThreeBands(result: DetectorResult) {
  const lt20 = Math.max(0, Math.min(1, Number(result.p_turnitin_lt20) || 0));
  const p100 = Math.max(0, Math.min(1, Number(result.p_turnitin_100) || 0));
  const mid = Math.max(0, 1 - lt20 - p100);
  const sum = lt20 + mid + p100 || 1;
  return {
    lt20: lt20 / sum,
    mid: mid / sum,
    p100: p100 / sum,
  };
}

function buildDotArray(lt20: number, mid: number, p100: number) {
  const g = Math.round(lt20 * 10);
  const r = Math.round(p100 * 10);
  const safeG = Math.min(10, Math.max(0, g));
  const safeR = Math.min(10 - safeG, Math.max(0, r));
  const safeM = Math.max(0, 10 - safeG - safeR);
  return [
    ...Array<"safe">(safeG).fill("safe"),
    ...Array<"mid">(safeM).fill("mid"),
    ...Array<"high">(safeR).fill("high"),
  ];
}

function outOfTen(p: number) {
  const n = Math.round(p * 10);
  return n;
}

interface DetectorResultPanelProps {
  result: DetectorResult;
  elapsed?: number;
  locale: "zh" | "en";
  isSample?: boolean;
}

/**
 * Evidence-backed risk communication result panel:
 * - L1: Plain-language verdict + Gigerenzer natural frequency ("out of 10 papers...")
 * - L2: Single 100%-stacked segmented bar with 50% dashed midpoint + 10-dot icon array
 * - L1.5: EPPM self-efficacy action plan (advises AGAINST rewriting when safe;
 *         2-option self-triage when borderline; low-weight neutral optional rewriter link)
 * - L3: Progressive disclosure accordion for P(0%), P(1-19%), raw_p90, v2_score
 */
export function DetectorResultPanel({
  result,
  elapsed,
  locale,
  isSample = false,
}: DetectorResultPanelProps) {
  const zh = locale === "zh";
  const tier = classifyRiskTier(result);
  const bands = normalizeThreeBands(result);
  const dots = buildDotArray(bands.lt20, bands.mid, bands.p100);
  const [onlyRisky, setOnlyRisky] = useState(false);
  const [selectedSent, setSelectedSent] = useState<DetectorSentence | null>(
    null
  );

  const sentences = result.sentences ?? [];
  const highSents = sentences.filter((s) => s.band === "high");
  const borderSents = sentences.filter((s) => s.band === "borderline");
  const topRisky = [...sentences]
    .filter((s) => s.prob >= 0.35 && !s.locked)
    .sort((a, b) => b.prob - a.prob)
    .slice(0, 5);

  const paragraphs: DetectorSentence[][] = [];
  for (const s of sentences) {
    if (onlyRisky && s.band === "low") continue;
    const pIdx = Number.isFinite(s.paragraph) ? s.paragraph : 0;
    if (!paragraphs[pIdx]) paragraphs[pIdx] = [];
    paragraphs[pIdx].push(s);
  }
  const nonEmptyParagraphs = paragraphs.filter((p) => p && p.length > 0);

  const safeOf10 = outOfTen(bands.lt20);
  const midOf10 = outOfTen(bands.mid);
  const highOf10 = Math.max(0, 10 - safeOf10 - midOf10);

  const naturalFreq = zh
    ? `在每 10 篇特徵相近的英文論文中，約 ${safeOf10} 篇會落入 Turnitin <20% 安全區，約 ${midOf10} 篇可能落在 20–99% 警戒區，${
        highOf10 === 0 ? "幾乎不會被判為 100%" : `約 ${highOf10} 篇可能達 100%`
      }。`
    : `Out of 10 papers with similar writing patterns, about ${safeOf10} land under Turnitin's 20% threshold, about ${midOf10} fall in the 20–99% watch band, and ${
        highOf10 === 0
          ? "almost none reach 100%"
          : `about ${highOf10} may reach 100%`
      }.`;

  const meta = {
    safe: {
      badge: zh ? "安全區 · 建議直接提交" : "Safe Band · Ready to Submit",
      title: zh
        ? "高機率安全過關，無需使用改寫工具"
        : "Likely safe under 20% — no rewrite needed",
      badgeClass:
        "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
      borderClass: "border-emerald-500/25 bg-emerald-500/[0.04]",
      Icon: ShieldCheck,
      iconClass: "bg-emerald-600 text-white",
    },
    borderline: {
      badge: zh ? "判定邊界 · 建議輕度微調" : "Borderline · Light Polish Advised",
      title: zh
        ? "處於判定邊界：不必整篇重寫，微調 2–3 段即可拉開安全距離"
        : "Right on the borderline — light edits to 2–3 paragraphs are enough",
      badgeClass:
        "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300",
      borderClass: "border-amber-500/25 bg-amber-500/[0.04]",
      Icon: Scale,
      iconClass: "bg-amber-600 text-white",
    },
    high: {
      badge: zh ? "高風險 · 不建議直接提交" : "High Risk · Revise Before Submitting",
      title: zh
        ? "偵測到明顯 AI 寫作特徵，建議先重寫高風險段落"
        : "Strong AI-writing signals detected — revise high-risk paragraphs first",
      badgeClass:
        "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
      borderClass: "border-rose-500/25 bg-rose-500/[0.04]",
      Icon: ShieldAlert,
      iconClass: "bg-rose-600 text-white",
    },
  }[tier];

  const TierIcon = meta.Icon;

  return (
    <div className="space-y-4">
      {/* L1: Calm Verdict + Natural Frequency */}
      <Card className={cn("p-5 shadow-none sm:p-6", meta.borderClass)}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
                meta.badgeClass
              )}
            >
              <TierIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {meta.badge}
            </span>
            {isSample ? (
              <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] text-muted-foreground">
                {zh ? "範例報告（示意數據）" : "Sample report (illustrative)"}
              </span>
            ) : null}
          </div>
          {typeof elapsed === "number" ? (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
              {zh ? `審計耗時 ${elapsed} 秒` : `Audited in ${elapsed}s`}
            </span>
          ) : null}
        </div>

        <h3 className="mt-4 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {meta.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {naturalFreq}
        </p>

        {/* L2: Single 100%-Stacked Risk Bar with 50% dashed midpoint + 10-dot array */}
        <div className="mt-6 rounded-xl border border-border bg-background p-4 sm:p-5">
          <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
            <span>{zh ? "Turnitin 校準風險分佈（總和 100%）" : "Calibrated Turnitin Band Distribution (Total 100%)"}</span>
            <span className="tabular-nums">50% {zh ? "參考線" : "midpoint"}</span>
          </div>

          <div className="relative mt-2.5">
            <div className="flex h-4 w-full overflow-hidden rounded-full bg-muted">
              {bands.lt20 > 0 ? (
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${bands.lt20 * 100}%` }}
                  title={`<20%: ${(bands.lt20 * 100).toFixed(1)}%`}
                />
              ) : null}
              {bands.mid > 0 ? (
                <div
                  className="h-full bg-amber-400 transition-all"
                  style={{ width: `${bands.mid * 100}%` }}
                  title={`20-99%: ${(bands.mid * 100).toFixed(1)}%`}
                />
              ) : null}
              {bands.p100 > 0 ? (
                <div
                  className="h-full bg-rose-500 transition-all"
                  style={{ width: `${bands.p100 * 100}%` }}
                  title={`100%: ${(bands.p100 * 100).toFixed(1)}%`}
                />
              ) : null}
            </div>
            {/* 50% dashed reference line */}
            <div
              className="pointer-events-none absolute -bottom-1 -top-1 left-1/2 w-px border-l border-dashed border-foreground/45"
              aria-hidden="true"
            />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="flex items-center justify-between rounded-lg bg-emerald-500/[0.06] px-3 py-2 sm:block">
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {zh ? "Turnitin <20% 安全區" : "Turnitin <20% Safe"}
              </div>
              <p className="text-lg font-semibold tabular-nums text-foreground sm:mt-1">
                {formatProbability(bands.lt20)}
              </p>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-amber-500/[0.08] px-3 py-2 sm:block">
              <div className="flex items-center gap-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                {zh ? "20–99% 警戒區" : "20–99% Watch Band"}
              </div>
              <p className="text-lg font-semibold tabular-nums text-foreground sm:mt-1">
                {formatProbability(bands.mid)}
              </p>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-rose-500/[0.06] px-3 py-2 sm:block">
              <div className="flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                {zh ? "Turnitin 100% 高危" : "Turnitin 100% High"}
              </div>
              <p className="text-lg font-semibold tabular-nums text-foreground sm:mt-1">
                {formatProbability(bands.p100)}
              </p>
            </div>
          </div>

          {/* Micro 10-dot Icon Array */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {dots.map((d, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-2.5 w-2.5 rounded-full",
                    d === "safe"
                      ? "bg-emerald-500"
                      : d === "mid"
                        ? "bg-amber-400"
                        : "bg-rose-500"
                  )}
                />
              ))}
              <span className="ml-1.5 text-[11px] text-muted-foreground">
                {zh ? "每點代表 10 篇中的 1 篇" : "Each dot = 1 of 10 similar papers"}
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground">
              {zh
                ? "註：Turnitin 通常對 <20% 顯示「*」不予標記"
                : "Note: Turnitin typically displays * (unflagged) under 20%"}
            </span>
          </div>
        </div>
      </Card>

      {/* Turnitin / Pangram-Style Interactive Sentence Highlight Report */}
      {sentences.length > 0 ? (
        <Card className="overflow-hidden shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-5 py-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                {zh
                  ? "逐句 Turnitin 風險高亮報告（點擊句子查看機率）"
                  : "Sentence-by-Sentence Turnitin Risk Highlights (click any sentence)"}
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {zh
                  ? `共 ${sentences.length} 句：高危 ${highSents.length} 句 · 邊界 ${borderSents.length} 句 · 安全 ${Math.max(0, sentences.length - highSents.length - borderSents.length)} 句`
                  : `${sentences.length} sentences: ${highSents.length} high-risk · ${borderSents.length} borderline · ${Math.max(0, sentences.length - highSents.length - borderSents.length)} clean`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-border bg-background p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setOnlyRisky(false)}
                  className={cn(
                    "rounded-full px-2.5 py-1 font-medium transition-colors",
                    !onlyRisky
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {zh ? "全文檢視" : "Full text"}
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyRisky(true)}
                  className={cn(
                    "rounded-full px-2.5 py-1 font-medium transition-colors",
                    onlyRisky
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {zh ? "只看風險句" : "Risky only"}
                </button>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => window.print()}
                className="h-7 rounded-full px-3 text-[11px]"
              >
                <Printer className="h-3 w-3" aria-hidden="true" />
                {zh ? "列印 / 存 PDF" : "Print / PDF"}
              </Button>
            </div>
          </div>

          {selectedSent ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-primary/[0.04] px-5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                    selectedSent.band === "high"
                      ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                      : selectedSent.band === "borderline"
                        ? "bg-amber-500/20 text-amber-800 dark:text-amber-300"
                        : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  )}
                >
                  {zh ? "此句 AI 風險：" : "Sentence AI risk: "}
                  {(selectedSent.prob * 100).toFixed(0)}%
                </span>
                <span className="text-muted-foreground">
                  {selectedSent.band === "high"
                    ? zh
                      ? "建議優先自行修改：更換主語、拆短句型或加入具體案例。"
                      : "Priority manual edit: vary syntax, change subject, or add a concrete example."
                    : selectedSent.band === "borderline"
                      ? zh
                        ? "邊界句：刪減制式連接詞即可顯著降低訊號。"
                        : "Borderline: trim formulaic transitions to lower signal."
                      : zh
                        ? "自然句：無需改動。"
                        : "Natural prose: no edit needed."}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSent(null)}
                className="text-[11px] text-muted-foreground underline hover:text-foreground"
              >
                {zh ? "收起" : "Close"}
              </button>
            </div>
          ) : null}

          <div className="space-y-4 p-5 text-sm leading-[1.85] text-foreground sm:p-6">
            {nonEmptyParagraphs.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                {zh
                  ? "沒有高風險或邊界句子——整篇文章行文自然！"
                  : "No high-risk or borderline sentences detected — your draft reads naturally."}
              </p>
            ) : (
              nonEmptyParagraphs.map((para, pIdx) => (
                <p key={pIdx} className="leading-[1.9]">
                  {para.map((s) => {
                    if (s.locked) {
                      return (
                        <span
                          key={s.i}
                          className="mr-1 inline select-none rounded bg-muted/80 px-1 py-0.5 text-muted-foreground blur-[4px]"
                          aria-hidden="true"
                        >
                          {s.text}
                        </span>
                      );
                    }
                    const isSelected = selectedSent?.i === s.i;
                    return (
                      <span
                        key={s.i}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedSent(s)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedSent(s);
                          }
                        }}
                        title={`${Math.round(s.prob * 100)}% AI`}
                        className={cn(
                          "mr-1 inline cursor-pointer rounded px-0.5 py-0.5 transition-colors",
                          s.band === "high"
                            ? "bg-rose-500/20 text-foreground underline decoration-rose-500/60 decoration-2 underline-offset-4 hover:bg-rose-500/30 dark:bg-rose-500/25"
                            : s.band === "borderline"
                              ? "bg-amber-400/25 text-foreground hover:bg-amber-400/35 dark:bg-amber-500/25"
                              : "hover:bg-muted",
                          isSelected && "ring-2 ring-primary/60"
                        )}
                      >
                        {s.text}
                        {s.band !== "low" ? (
                          <sup className="ml-0.5 font-mono text-[10px] font-semibold tabular-nums text-foreground/75">
                            {Math.round(s.prob * 100)}%
                          </sup>
                        ) : null}
                      </span>
                    );
                  })}
                </p>
              ))
            )}
          </div>

          {result.teaser_locked ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-primary/20 bg-primary/[0.06] px-5 py-4 text-xs">
              <div>
                <p className="font-semibold text-foreground">
                  {zh
                    ? `免費體驗預覽：已免費標出第 1 句最高風險句，其餘 ${result.locked_count ?? 0} 句已模糊上鎖`
                    : `Free teaser preview: top risky sentence shown; ${result.locked_count ?? 0} more flagged sentences locked`}
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {zh
                    ? "儲值點數即可解鎖完整逐句 Turnitin 高亮報告（單篇救急包 HK$38 / 7 點，或邀請 1 位同學首充即送 3 點）。"
                    : "Top up credits to unlock full sentence-by-sentence Turnitin highlights (HK$38 for 7 credits, or invite a friend for +3 credits)."}
                </p>
              </div>
              <Button asChild size="sm" className="shrink-0 rounded-full">
                <Link href="/billing">
                  {zh ? "儲值解鎖完整高亮" : "Unlock full highlights"}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          ) : null}

          {topRisky.length > 0 ? (
            <div className="border-t border-border bg-muted/20 px-5 py-4">
              <p className="text-xs font-semibold text-foreground">
                {zh
                  ? "手搓改寫優先清單（最影響 Turnitin 分數的句子）"
                  : "Priority Manual-Edit List (highest-impact sentences)"}
              </p>
              <ul className="mt-2.5 space-y-2">
                {topRisky.map((s) => (
                  <li
                    key={s.i}
                    onClick={() => setSelectedSent(s)}
                    className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-background px-3 py-2 text-xs transition-colors hover:border-primary/40"
                  >
                    <span
                      className={cn(
                        "mt-0.5 shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums",
                        s.band === "high"
                          ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                          : "bg-amber-500/20 text-amber-800 dark:text-amber-300"
                      )}
                    >
                      {Math.round(s.prob * 100)}%
                    </span>
                    <span className="line-clamp-2 text-muted-foreground">
                      {s.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Card>
      ) : null}

      {/* L1.5: Objective Next-Step Action Plan (EPPM Danger Control + Anti-Reactance) */}
      {tier === "safe" ? (
        <Card className="border-emerald-500/20 bg-background p-5 shadow-none sm:p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-foreground">
                {zh
                  ? "建議行動：無需改寫，核對格式後可直接交稿"
                  : "Recommended step: No rewrite needed — verify formatting and submit"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {zh
                  ? "這份稿件已處於低風險區間，我們不建議你多花時間或點數進行改寫。交稿前只需做好以下兩項基本檢查："
                  : "Your draft is already inside the low-risk band. We advise against spending extra time or credits rewriting it:"}
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  {zh
                    ? "核對參考文獻（APA / Harvard）與圖表編號是否齊全"
                    : "Double-check APA / Harvard citations and figure numbering"}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  {zh
                    ? "保留你的 Google Docs / Word 編輯版本紀錄以備查驗"
                    : "Keep your Google Docs / Word version history as normal practice"}
                </li>
              </ul>
            </div>
          </div>
        </Card>
      ) : tier === "borderline" ? (
        <Card className="p-5 shadow-none sm:p-6">
          <p className="text-sm font-semibold text-foreground">
            {zh
              ? "下一步怎麼選？（免付費自助判斷）"
              : "What should you do next? (Self-triage guide)"}
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <p className="text-xs font-semibold text-foreground">
                {zh
                  ? "情況 A｜趕時間，或屬低權重平時作業"
                  : "Case A · Tight deadline / lower-weight coursework"}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {zh
                  ? `落入 100% 高危的機率偏低（${formatProbability(bands.p100)}）。若時間緊迫，保留你的 Google Docs / Word 寫作版本紀錄後即可直接提交。`
                  : `High-risk 100% probability is low (${formatProbability(bands.p100)}). If pressed for time, keep your version history and submit as is.`}
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.04] p-4">
              <p className="text-xs font-semibold text-foreground">
                {zh
                  ? "情況 B｜高權重論文，想把安全區拉高至 70%+"
                  : "Case B · High-stakes paper (aim for 70%+ safe band)"}
              </p>
              <ol className="mt-1.5 space-y-1 text-xs leading-relaxed text-muted-foreground">
                <li>
                  1.{" "}
                  {zh
                    ? "檢查開頭、過渡段與結論，刪減 Furthermore / In conclusion / crucial role 等模板詞"
                    : "Trim formulaic transitions (Furthermore, crucial role, in conclusion) in intro/outro"}
                </li>
                <li>
                  2.{" "}
                  {zh
                    ? "把長短過於工整的排比句拆成一長一短，補入具體案例或個人分析"
                    : "Break uniform long sentences into varied lengths with concrete examples"}
                </li>
                <li>
                  3.{" "}
                  {zh
                    ? "5–10 分鐘微調後重新預檢，確認 <20% 比例明顯上升即可"
                    : "Re-screen after 5–10 min of edits to confirm the <20% band rises"}
                </li>
              </ol>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-border pt-4 text-xs text-muted-foreground">
            <span>
              {zh
                ? "不想手動逐段微調？預檢模型獨立校準，手動修改與工具輔助同樣有效。"
                : "Short on time? Manual edits work just as well — our pre-screen is calibrated independently."}
            </span>
            <Link
              href="/rewriter"
              className="inline-flex items-center gap-1 font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary"
            >
              {zh ? "選配：只改邊界段落" : "Optional: rewrite risky paragraphs"}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      ) : (
        <Card className="p-5 shadow-none sm:p-6">
          <p className="text-sm font-semibold text-foreground">
            {zh
              ? "建議先降風險再提交（兩種方式皆可）"
              : "Recommended: lower risk before submitting (two equal options)"}
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <p className="text-xs font-semibold text-foreground">
                {zh ? "方式一｜自行免費重寫（推薦）" : "Option 1 · Rewrite manually (free)"}
              </p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                <li>
                  •{" "}
                  {zh
                    ? "用具體研究作者、數據或案例作為句子主語，減少空泛總結"
                    : "Lead sentences with specific authors, data, or cases instead of broad summaries"}
                </li>
                <li>
                  •{" "}
                  {zh
                    ? "打破每段「主題句 → 三個排比論點 → 總結句」的固定 AI 結構"
                    : "Break repetitive topic-sentence → 3-point → summary paragraph templates"}
                </li>
                <li>
                  •{" "}
                  {zh
                    ? "改完後再測一次，確認落入 <20% 安全區"
                    : "Re-check after editing to verify you moved into the <20% band"}
                </li>
              </ul>
            </div>
            <div className="flex flex-col justify-between rounded-xl border border-dashed border-border bg-background p-4">
              <div>
                <p className="text-xs font-semibold text-foreground">
                  {zh
                    ? "方式二｜選配：自動局部降 AI 改寫"
                    : "Option 2 · Optional automated paragraph rewrite"}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {zh
                    ? "若截稿時間緊迫，可只針對高風險段落進行自動改寫，鎖定數字、APA 引用與原 Word 排版。預檢標準獨立運作，不因是否使用改寫而改變。"
                    : "If you are near deadline, rewrite only high-risk paragraphs while locking numbers, APA citations, and Word layout. Pre-screen standards are completely independent."}
                </p>
              </div>
              <Link
                href="/rewriter"
                className="mt-3 inline-flex w-fit items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                {zh ? "前往自動改寫工具" : "Open automated rewriter"}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* L3: Collapsed Technical Calibration Metrics */}
      <details className="group rounded-xl border border-border bg-background px-4 py-3">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium text-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            {zh
              ? "查看進階校準數據（P(0%)、句級風險指數、字數與方法邊界）"
              : "View technical calibration metrics (P(0%), sentence index, length & boundaries)"}
          </span>
          <ChevronDown
            className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div className="mt-4 space-y-4 border-t border-border pt-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">
                {zh ? "Turnitin 0% 機率" : "P(Turnitin = 0%)"}
              </p>
              <p className="mt-1 text-base font-semibold tabular-nums text-foreground">
                {formatProbability(result.p_turnitin_0)}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {zh ? "完全不被標出任何一句的機率" : "Zero flagged sentences"}
              </p>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">
                {zh ? "1–19% 輕微訊號" : "1–19% mild signal"}
              </p>
              <p className="mt-1 text-base font-semibold tabular-nums text-foreground">
                {formatProbability(result.p_turnitin_1_19)}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {zh ? "通常仍歸類於 <20% 安全區" : "Still inside <20% safe band"}
              </p>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">
                {zh ? "底層句級風險指數" : "Sentence risk index"}
              </p>
              <p className="mt-1 text-base font-semibold tabular-nums text-foreground">
                {result.v2_score}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  ({detectorBandLabel(result.v2_band, locale)})
                </span>
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {zh ? "底層語氣原始分，非最終百分比" : "Raw stylistic score, not Turnitin %"}
              </p>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">
                {zh ? "分析規模" : "Analysed scope"}
              </p>
              <p className="mt-1 text-base font-semibold tabular-nums text-foreground">
                {result.words.toLocaleString()} {zh ? "字" : "words"}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {result.n_sentences.toLocaleString()} {zh ? "句" : "sentences"}
                {typeof result.raw_p90 === "number"
                  ? ` · ${zh ? "高危段強度" : "tail"} ${result.raw_p90.toFixed(1)}`
                  : ""}
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            {zh
              ? "校準邊界聲明：本報告由獨立多模型集成產生，針對英文學術論文在 Turnitin 的「<20% 低風險門檻」進行統計校準。Naturalizer 與 Turnitin LLC 無官方關聯，輸出為交稿前獨立風險參考，不取代院校官方檢測報告。"
              : "Methodology note: Produced by an independent multi-model ensemble calibrated around Turnitin's <20% threshold for English academic drafts. Naturalizer is not affiliated with Turnitin LLC and does not replace official institutional reports."}
          </p>
        </div>
      </details>
    </div>
  );
}
