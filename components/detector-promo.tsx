"use client";

import Link from "next/link";
import { ArrowRight, ScanSearch, ShieldCheck } from "lucide-react";

import { useSite } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { copyFor } from "@/lib/detector-copy";

/**
 * Landing-page bridge to /detector. It shows the shape of the output without
 * pretending the sample numbers are a real result.
 */
export function DetectorPromo() {
  const { locale } = useSite();
  const copy = copyFor(locale).promo;

  const bars = [
    { label: "0%", value: 62, tone: "bg-primary" },
    { label: "<20%", value: 71, tone: "bg-blue-600" },
    { label: "100%", value: 3, tone: "bg-destructive" },
  ];

  return (
    <section id="detector" className="border-b border-border/60">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">
              <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.eyebrow}
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-4xl">
              {copy.title}
            </h2>
            <p className="mt-4 max-w-xl text-balance text-base leading-relaxed text-muted-foreground">
              {copy.description}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild className="rounded-full">
                <Link href="/detector">
                  {copy.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.note}
              </span>
            </div>
          </div>

          <Card className="overflow-hidden shadow-none">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Turnitin tri-prob
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                {locale === "zh" ? "介面示意" : "UI preview"}
              </span>
            </div>
            <div className="space-y-4 p-5">
              {bars.map((bar) => (
                <div key={bar.label}>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-foreground">
                      {bar.label}
                    </span>
                    <span className="tabular-nums text-muted-foreground">
                      {bar.value}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${bar.tone}`}
                      style={{ width: `${bar.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-border bg-muted/30 px-5 py-3 text-[10px] leading-relaxed text-muted-foreground">
              {locale === "zh"
                ? "示意數字，不是真實檢測結果；實際輸出以 /detector 為準。"
                : "Illustrative numbers only; the real output is on /detector."}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
