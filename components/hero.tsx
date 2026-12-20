"use client";

import Link from "next/link";
import { ArrowRight, Check, ChevronRight } from "lucide-react";

import { DetectScanIcon, RewriteSparkIcon } from "@/components/brand-icons";
import { useSite } from "@/components/providers";
import { Button } from "@/components/ui/button";

/**
 * Refined Apple × Google minimalist hero:
 * restrained top aurora wash, bespoke SVG icons, optical gradient accent line,
 * and macOS-style Before/After showcase card.
 */
export function Hero() {
  const { copy, locale } = useSite();
  const zh = locale === "zh";

  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-background">
      <div className="relative mx-auto w-full max-w-6xl px-6 pb-20 pt-16 text-center md:pb-28 md:pt-24">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/85 px-3.5 py-1.5 text-xs font-medium text-primary shadow-[0_1px_3px_rgba(15,23,42,0.06)] backdrop-blur dark:border-primary/30 dark:bg-white/[0.05]">
          <RewriteSparkIcon className="h-4 w-4" />
          {copy.hero.badge}
        </span>

        <h1 className="mx-auto mt-6 max-w-4xl text-balance text-[2.5rem] font-semibold leading-[1.06] tracking-[-0.038em] text-foreground sm:text-6xl md:text-[4.25rem]">
          {copy.hero.titleA}
          <span className="mt-1.5 block bg-gradient-to-r from-foreground/80 via-primary to-[hsl(var(--brand-indigo))] bg-clip-text text-transparent dark:from-white/95 dark:via-primary dark:to-[hsl(var(--brand-cyan))]">
            {copy.hero.titleB}
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
          {copy.hero.description}
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="w-full rounded-full sm:w-auto">
            <Link href="/detector">
              <DetectScanIcon className="h-4 w-4 [&_path]:stroke-white [&_rect]:stroke-white" />
              {copy.hero.primary}
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="w-full rounded-full sm:w-auto"
          >
            <Link href="/rewriter">
              {copy.hero.secondary}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-5 flex flex-col items-center gap-2">
          <Link
            href="/showcase"
            className="group inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            <span>
              {zh
                ? "觀看真實 Turnitin 實測與五階段引擎互動演示"
                : "Explore live Turnitin benchmarks & 5-stage engine demo"}
            </span>
            <ChevronRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <p className="text-xs text-muted-foreground">{copy.hero.note}</p>
        </div>

        {/* macOS-inspired Before/After showcase card */}
        <div className="mx-auto mt-14 max-w-3xl overflow-hidden rounded-2xl border border-border/85 bg-card text-left shadow-[0_2px_6px_rgba(15,23,42,0.05),0_20px_48px_-20px_rgba(15,23,42,0.14)] dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_56px_-20px_rgba(0,0,0,0.75)]">
          <div className="flex items-center justify-between gap-4 border-b border-border/70 bg-muted/40 px-5 py-3 text-xs text-muted-foreground dark:border-white/[0.06] dark:bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-border dark:bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-border dark:bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-primary/55" />
              </span>
              <span className="font-medium text-foreground/80">
                {copy.hero.previewLabel}
              </span>
            </div>
            <span className="rounded-full bg-background/80 px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground ring-1 ring-border/70 dark:bg-white/[0.04] dark:ring-white/[0.08]">
              {copy.hero.previewMeta}
            </span>
          </div>

          <div className="grid divide-y divide-border/70 dark:divide-white/[0.06] md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="p-5 sm:p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {copy.hero.beforeLabel}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                {copy.hero.before}
              </p>
            </div>
            <div className="bg-primary/[0.03] p-5 dark:bg-primary/[0.06] sm:p-6">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                <RewriteSparkIcon className="h-3.5 w-3.5" />
                {copy.hero.afterLabel}
              </p>
              <p className="mt-3 text-[15px] font-medium leading-relaxed text-foreground">
                {copy.hero.after}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border/70 bg-muted/25 px-5 py-3 text-xs text-muted-foreground dark:border-white/[0.06] dark:bg-white/[0.015]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              {copy.hero.checks.map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {item}
                </span>
              ))}
            </div>
            <Link
              href="/showcase"
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              {zh ? "互動對比與實測報告" : "Interactive proof"}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
