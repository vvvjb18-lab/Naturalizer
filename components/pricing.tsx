"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Calculator,
  Check,
  MessageCircle,
  Sparkles,
} from "lucide-react";

import { useSite } from "@/components/providers";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  PRICING_PLANS,
  calculateRewriteQuote,
  formatHKD,
} from "@/lib/pricing";
import { WHATSAPP_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * 3-tier ethical decoy pricing (HK$9 / HK$19 / HK$29) + compact pay-as-you-go
 * word-count estimator (HK$12 base + HK$0.01/word). Everything is free during
 * temporary pre-launch testing.
 */
export function Pricing() {
  const { copy, locale } = useSite();
  const [wordInput, setWordInput] = useState("1500");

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
            {copy.pricing.testBanner}
          </span>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const meta = copy.pricing.plans[plan.id];
            return (
              <Card
                key={plan.id}
                className={cn(
                  "relative flex flex-col justify-between p-6 shadow-none transition-colors",
                  plan.featured
                    ? "border-primary bg-primary/[0.03] ring-1 ring-primary/25"
                    : "border-border bg-card"
                )}
              >
                <div>
                  <div className="flex min-h-[24px] items-center justify-between gap-2">
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      {meta.name}
                    </h3>
                    {meta.badge ? (
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                          plan.featured
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {meta.badge}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-5 flex items-baseline gap-2.5">
                    <span className="text-4xl font-semibold tabular-nums tracking-tight text-foreground">
                      HK${plan.price}
                    </span>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                      {copy.pricing.testPriceTag}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs font-medium text-primary">
                    {meta.unitAnchor}
                  </p>
                  <p className="mt-3 text-sm font-medium text-foreground">
                    {meta.allowance}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {meta.validity}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">
                    {meta.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  asChild
                  variant={plan.featured ? "default" : "outline"}
                  className="mt-6 w-full rounded-full"
                >
                  <Link href={plan.href}>
                    {meta.cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </Card>
            );
          })}
        </div>

        <Card className="mt-8 p-5 shadow-none sm:p-6">
          <div className="grid items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Calculator
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                {copy.pricing.calculator.title}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {copy.pricing.calculator.subtitle}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <label
                  htmlFor="pricing-words-input"
                  className="text-xs font-medium text-foreground"
                >
                  {copy.pricing.calculator.inputLabel}
                </label>
                <input
                  id="pricing-words-input"
                  type="number"
                  min={50}
                  max={20000}
                  step={100}
                  value={wordInput}
                  onChange={(event) => setWordInput(event.target.value)}
                  placeholder="1500"
                  className="h-9 w-36 rounded-xl border border-input bg-background px-3 text-sm tabular-nums text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20"
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  {copy.pricing.calculator.plannedLabel}
                </span>
                <span className="text-2xl font-semibold tabular-nums tracking-tight text-foreground">
                  {quote ? formatHKD(quote.amount, locale) : "—"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/70 pt-2 text-xs">
                <span className="text-muted-foreground">
                  {copy.pricing.calculator.testLabel}
                </span>
                <span className="font-semibold text-primary">
                  {copy.pricing.calculator.testValue}
                </span>
              </div>
              {quote && quote.amount >= 19 ? (
                <p className="mt-2.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-[11px] font-medium text-primary">
                  {copy.pricing.calculator.nudge}
                </p>
              ) : null}
              {quote && quote.overTestLimit ? (
                <p className="mt-2 text-[11px] text-muted-foreground">
                  {copy.pricing.calculator.overCap}
                </p>
              ) : null}
            </div>
          </div>
        </Card>

        <p className="mx-auto mt-6 max-w-3xl text-center text-xs leading-relaxed text-muted-foreground">
          {copy.pricing.note}{" "}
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
    </section>
  );
}
