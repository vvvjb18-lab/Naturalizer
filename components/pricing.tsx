"use client";

import Link from "next/link";
import { ArrowRight, Check, MessageCircle, Sparkles } from "lucide-react";

import { useSite } from "@/components/providers";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PRICING_PLANS } from "@/lib/pricing";
import { WHATSAPP_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Flat per-action tokenomics (HK$38 / HK$68 / HK$128):
 * - 1 credit = 1 full Turnitin AI pre-screen + sentence highlight report
 * - 5 credits = 1 full-essay automated rewrite (with unmet-target refund guarantee)
 * Zero per-word mental math; one-time purchase valid 180 days.
 */
export function Pricing() {
  const { copy, locale } = useSite();
  const zh = locale === "zh";

  return (
    <section id="pricing" className="border-b border-border/60">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
        <SectionHeading
          eyebrow={copy.pricing.eyebrow}
          title={copy.pricing.title}
          description={copy.pricing.description}
        />

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.pricing.testBanner}
          </span>
          <Link
            href="/billing"
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-500/15 dark:text-amber-300"
          >
            ✦{" "}
            {zh
              ? "或直接玩「單點扭蛋儲值」HK$5 / 點自由疊加（滿 5 點必掉金蛋）→"
              : "Or try HK$5/credit Gacha Dispenser (stack any count, +1 bonus at 5+) →"}
          </Link>
        </div>

        <div className="mx-auto mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-center">
            <p className="text-xs font-semibold text-foreground">
              {zh
                ? "1 點 ＝ 1 次全篇預檢 ＋ 逐句高亮報告"
                : "1 credit = 1 full pre-screen + sentence highlights"}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {zh
                ? "低至 HK$1.71／次（坊間 Turnitin 代查約 HK$45）"
                : "As low as HK$1.71 / check (vs ~HK$45 resellers)"}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-center">
            <p className="text-xs font-semibold text-foreground">
              {zh
                ? "5 點 ＝ 1 篇全自動改寫（含免費深度重試保障）"
                : "5 credits = 1 full automated rewrite (free re-tune included)"}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {zh
                ? "不按字數跳錶 · 未達 <20% 可同稿免費深度重試 1 次"
                : "Flat per essay · 1 free same-draft deep re-tune if <20% not met"}
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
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
                      {plan.billingMode === "subscription"
                        ? zh
                          ? "每月續訂"
                          : "/ month"
                        : copy.pricing.testPriceTag}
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

        <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-muted-foreground">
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
