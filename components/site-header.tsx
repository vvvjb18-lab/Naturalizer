"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Coins, ExternalLink, MessageCircle } from "lucide-react";

import { useSite } from "@/components/providers";
import { LanguageToggle, ThemeToggle } from "@/components/site-controls";
import { Button } from "@/components/ui/button";
import { detectorCopy } from "@/lib/detector-copy";
import { rewriterCopy } from "@/lib/rewriter-copy";
import { CAROUSELL_LISTING_URL, WHATSAPP_URL } from "@/lib/site";

/**
 * Sticky navigation. Language and theme controls stay visible at every
 * breakpoint; the section links appear once there is room for them.
 */
export function SiteHeader() {
  const { copy, locale } = useSite();
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/billing/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { user?: { credits?: number } | null } | null) => {
        if (active && data?.user && typeof data.user.credits === "number") {
          setCredits(data.user.credits);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const links = [
    { href: "/rewriter", label: rewriterCopy[locale].nav },
    { href: "/detector", label: detectorCopy[locale].nav },
    { href: "/billing", label: locale === "zh" ? "點數儲值" : "Credits" },
    { href: "/#pricing", label: copy.nav.pricing },
    { href: "/#faq", label: copy.nav.faq },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 text-[17px] font-semibold tracking-tight text-foreground"
        >
          Naturalizer<span className="text-primary">.</span>
        </Link>

        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label="Main navigation"
        >
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <a
            href={CAROUSELL_LISTING_URL}
            target="_blank"
            rel="noreferrer"
            className="mr-1 hidden items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground xl:inline-flex"
          >
            {copy.common.carousell}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            aria-label={copy.common.whatsappCta}
            title={copy.common.whatsappCta}
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:inline-flex"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </a>
          {credits !== null ? (
            <Link
              href="/billing"
              className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-primary transition-colors hover:bg-primary/15"
              title={locale === "zh" ? "查看點數餘額" : "View credit balance"}
            >
              <Coins className="h-3.5 w-3.5" aria-hidden="true" />
              {credits} {locale === "zh" ? "點" : "cr"}
            </Link>
          ) : null}
          <LanguageToggle />
          <ThemeToggle />
          <Button asChild size="sm" className="rounded-full px-3 sm:px-4">
            <Link href="/rewriter">
              <span className="hidden sm:inline">{copy.nav.cta}</span>
              <span className="sm:hidden">{copy.nav.ctaShort}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
