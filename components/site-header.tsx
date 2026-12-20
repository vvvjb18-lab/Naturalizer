"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Coins,
  FileEdit,
  GraduationCap,
  LogOut,
  Menu,
  ScanSearch,
  User,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { CreditGemIcon, NaturalizerLogoMark } from "@/components/brand-icons";
import { useSite } from "@/components/providers";
import { LanguageToggle, ThemeToggle } from "@/components/site-controls";
import { Button } from "@/components/ui/button";
import { detectorCopy } from "@/lib/detector-copy";
import { rewriterCopy } from "@/lib/rewriter-copy";
import { cn } from "@/lib/utils";

function userInitial(email: string) {
  const ch = email.trim()[0];
  return ch ? ch.toUpperCase() : "U";
}

function userDisplayName(email: string) {
  return email.split("@")[0] || email;
}

/**
 * Commercial SaaS navigation bar:
 * - Active route highlighting
 * - Distinct logged-out ("Sign in" + "Start") vs logged-in (Credit pill + Avatar dropdown)
 * - Responsive mobile drawer menu for < lg screens
 */
export function SiteHeader() {
  const { copy, locale } = useSite();
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const zh = locale === "zh";

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [menuOpen]);

  const links = [
    { href: "/showcase", label: zh ? "實測報告" : "Benchmarks" },
    { href: "/detector", label: detectorCopy[locale].nav },
    { href: "/rewriter", label: rewriterCopy[locale].nav },
    { href: "/billing", label: zh ? "點數儲值" : "Credits" },
    ...(user
      ? [{ href: "/account", label: zh ? "個人中心" : "Account" }]
      : [
          { href: "/#pricing", label: copy.nav.pricing },
          { href: "/#faq", label: copy.nav.faq },
        ]),
  ];

  async function handleLogout() {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    router.push("/");
  }

  return (
    <header className="surface-glass sticky top-0 z-50 border-b border-border/70 dark:border-white/[0.07]">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 text-[16px] font-semibold tracking-[-0.02em] text-foreground transition-opacity hover:opacity-90"
          >
            <NaturalizerLogoMark className="h-7 w-7 shadow-[0_2px_8px_rgba(22,104,243,0.28)]" />
            <span>Naturalizer</span>
          </Link>

          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="Main navigation"
          >
            {links.map((item) => {
              const active =
                item.href !== "/" &&
                !item.href.startsWith("/#") &&
                pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-sm transition-colors",
                    active
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <LanguageToggle />
          <ThemeToggle />

          {loading ? (
            <div className="h-8 w-20 animate-pulse rounded-full bg-muted" />
          ) : user ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                href="/billing"
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-primary transition-colors hover:bg-primary/15"
                title={zh ? "前往儲值點數" : "Top up credits"}
              >
                <CreditGemIcon className="h-3.5 w-3.5" />
                <span>
                  {user.credits} {zh ? "點" : "cr"}
                </span>
              </Link>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-expanded={menuOpen}
                  aria-label={zh ? "開啟帳戶選單" : "Open account menu"}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background pl-1 pr-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-[11px] font-semibold text-background">
                    {userInitial(user.email)}
                  </span>
                  <span className="hidden max-w-[96px] truncate sm:inline">
                    {userDisplayName(user.email)}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-muted-foreground transition-transform",
                      menuOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                {menuOpen ? (
                  <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg">
                    <div className="border-b border-border px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {user.email}
                        </p>
                        {user.isEduHk ? (
                          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                            <GraduationCap className="h-2.5 w-2.5" />
                            .edu.hk
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {zh
                          ? `可用餘額：${user.credits} 點 · 免費預告剩 ${user.freeTeaserRemaining} 次`
                          : `Balance: ${user.credits} credits · ${user.freeTeaserRemaining} free teasers`}
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/account"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                        {zh ? "個人中心與明細" : "Account & Activity"}
                      </Link>
                      <Link
                        href="/billing"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        <Wallet className="h-3.5 w-3.5 text-muted-foreground" />
                        {zh ? "點數儲值與邀請" : "Credits & Referrals"}
                      </Link>
                      <Link
                        href="/detector"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        <ScanSearch className="h-3.5 w-3.5 text-muted-foreground" />
                        {zh ? "Turnitin 風險預檢（1 點）" : "AI Pre-screen (1 cr)"}
                      </Link>
                      <Link
                        href="/rewriter"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        <FileEdit className="h-3.5 w-3.5 text-muted-foreground" />
                        {zh ? "自動降 AI 改寫（5 點）" : "AI Rewriter (5 cr)"}
                      </Link>
                    </div>

                    <div className="border-t border-border pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        {zh ? "登出帳戶" : "Sign out"}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="hidden rounded-full px-3 sm:inline-flex"
              >
                <Link href="/billing">{zh ? "登入" : "Sign in"}</Link>
              </Button>
              <Button asChild size="sm" className="rounded-full px-3.5">
                <Link href="/billing">
                  <span>{zh ? "免費開始" : "Get started"}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={zh ? "切換導覽選單" : "Toggle navigation"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-border bg-background px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {links.map((item) => {
              const active =
                item.href !== "/" &&
                !item.href.startsWith("/#") &&
                pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-1 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4" />
                {zh ? "登出帳戶" : "Sign out"}
              </button>
            ) : (
              <Link
                href="/billing"
                className="mt-1 rounded-xl bg-primary px-3.5 py-2.5 text-center text-sm font-medium text-primary-foreground"
              >
                {zh ? "登入 / 免費開戶送體驗點" : "Sign in / Claim free credits"}
              </Link>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
