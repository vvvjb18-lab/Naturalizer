"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Calculator,
  MessageCircle,
  ScanSearch,
  Sparkles,
} from "lucide-react";

import { useSite } from "@/components/providers";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  REWRITE_PRICING,
  calculateRewriteQuote,
  formatHKD,
} from "@/lib/pricing";
import { WHATSAPP_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Automated compute-based pricing for both core services:
 * 1) Automated AI-reduction academic rewriter (/rewriter) — progressive tiers from HK$25
 * 2) Standalone Turnitin <20% probability pre-screen (/detector) — HK$3/check
 * Both are free during temporary pre-launch testing.
 */
export function Pricing() {
  const { copy, locale } = useSite();
  const [wordInput, setWordInput] = useState("1000");

  const parsedWords = Number(wordInput.replace(/,/g, "").trim());
  const quote =
    Number.isFinite(parsedWords) && parsedWords > 0
      ? calculateRewriteQuote(parsedWords)
      : null;

  return (
    <section id="pricing" className="border-b border-border/60">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
        <SectionHeading
          eyebrow={copy.pricing.eyebrow}
          title={copy.pricing.title}
          description={copy.pricing.description}
        />

        <div className="mt-7 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {locale === "zh"
              ? `臨時測試期間全面免費 · 暫不收款（改寫單次上限 ${REWRITE_PRICING.testMaxWords.toLocaleString()} 字）`
              : `Free during temporary testing · No payment taken (rewriter cap ${REWRITE_PRICING.testMaxWords.toLocaleString()} words)`}
          </span>
        </div>

        <p className="mx-auto mt-4 max-w-2xl text-center text-xs leading-relaxed text-muted-foreground">
          {copy.pricing.turnitinNote}
        </p>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <p className="text-sm font-medium text-foreground">
                {locale === "zh"
                  ? "服務一：自動降 AI 學術改寫（正式計劃費率）"
                  : "Service 1: Automated AI Rewriter (Planned Rates)"}
              </p>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                HKD
              </span>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">
                    {copy.pricing.rangeHeader}
                  </th>
                  <th className="px-5 py-3 font-medium">
                    {copy.pricing.rateHeader}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {copy.pricing.tiers.map((tier, index) => (
                  <tr
                    key={tier.range}
                    className={cn(index === 0 && "bg-primary/[0.04]")}
                  >
                    <td className="px-5 py-4 font-medium text-foreground">
                      {tier.range}
                    </td>
                    <td className="px-5 py-4 text-foreground">
                      <span className="tabular-nums font-medium">
                        {tier.rate}
                      </span>
                      {tier.note ? (
                        <span className="ml-2 block text-xs text-muted-foreground sm:inline">
                          {tier.note}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Card className="flex flex-col justify-between p-5 shadow-none sm:p-6">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Calculator
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                {copy.pricing.estimateLabel}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {locale === "zh"
                  ? "輸入稿件字數，即時預覽正式上線後的自動改寫費用（測試期間免費）。"
                  : "Enter a word count to preview planned launch pricing (free during testing)."}
              </p>

              <div className="mt-4">
                <label
                  htmlFor="pricing-words-input"
                  className="text-xs font-medium text-foreground"
                >
                  {locale === "zh" ? "稿件字數（英文詞數）" : "Draft word count"}
                </label>
                <input
                  id="pricing-words-input"
                  type="number"
                  min={50}
                  max={20000}
                  step={50}
                  value={wordInput}
                  onChange={(event) => setWordInput(event.target.value)}
                  placeholder="e.g. 1000"
                  className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm tabular-nums text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20"
                />
              </div>

              <div className="mt-4 rounded-xl border border-border bg-muted/40 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    {locale === "zh" ? "正式計劃估算" : "Planned launch price"}
                  </span>
                  <span className="text-2xl font-semibold tabular-nums tracking-tight text-foreground">
                    {quote ? formatHKD(quote.amount, locale) : "—"}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/70 pt-2 text-xs">
                  <span className="text-muted-foreground">
                    {locale === "zh" ? "臨時測試期間" : "During temporary test"}
                  </span>
                  <span className="font-semibold text-primary">
                    {locale === "zh" ? "HK$0（免費體驗）" : "HK$0 (Free test)"}
                  </span>
                </div>
                {quote && quote.overTestLimit ? (
                  <p className="mt-2 text-[11px] leading-relaxed text-amber-700 dark:text-amber-300">
                    {locale === "zh"
                      ? `測試期間單次上限 ${REWRITE_PRICING.testMaxWords.toLocaleString()} 字；超過上限可分段上傳。`
                      : `Testing is capped at ${REWRITE_PRICING.testMaxWords.toLocaleString()} words per upload; split longer drafts into parts.`}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <Button asChild className="flex-1 rounded-full">
                <Link href="/rewriter">
                  {copy.pricing.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full">
                <Link href="/detector">
                  <ScanSearch className="h-4 w-4" aria-hidden="true" />
                  {locale === "zh" ? "AI 檢測" : "AI check"}
                </Link>
              </Button>
            </div>
          </Card>
        </div>

        <p className="mt-8 text-center text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          {copy.pricing.examplesLabel}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {copy.pricing.examples.map((example) => (
            <Card key={example.words} className="p-5 shadow-none">
              <p className="text-xs text-muted-foreground">{example.words}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-foreground">
                {example.amount}
              </p>
            </Card>
          ))}
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="border-b border-border px-5 py-5 sm:px-6">
            <h3 className="text-sm font-medium text-foreground">
              {copy.pricing.gearTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {copy.pricing.gearDescription}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left text-sm">
              <thead className="bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">
                    {copy.pricing.gearColumns.tier}
                  </th>
                  <th className="px-5 py-3 font-medium">
                    {copy.pricing.gearColumns.time}
                  </th>
                  <th className="px-5 py-3 font-medium">
                    {copy.pricing.gearColumns.fee}
                  </th>
                  <th className="px-5 py-3 font-medium">
                    {copy.pricing.gearColumns.note}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {copy.pricing.gearRows.map((row) => (
                  <tr key={row.tier}>
                    <td className="px-5 py-4 font-medium text-foreground">
                      {row.tier}
                    </td>
                    <td className="px-5 py-4 tabular-nums text-foreground">
                      {row.time}
                    </td>
                    <td className="px-5 py-4 tabular-nums text-foreground">
                      {row.fee}
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-primary">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="border-t border-border px-5 py-4 text-xs leading-relaxed text-muted-foreground sm:px-6">
            {copy.pricing.gearNote}{" "}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary"
            >
              <MessageCircle className="h-3 w-3" aria-hidden="true" />
              {copy.common.whatsappShort}
            </a>
          </p>
        </div>

        <p className="mx-auto mt-6 max-w-3xl text-center text-xs leading-relaxed text-muted-foreground">
          {copy.pricing.note}
        </p>
      </div>
    </section>
  );
}
