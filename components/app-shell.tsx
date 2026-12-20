"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  GraduationCap,
  LogOut,
  Plus,
} from "lucide-react";
import type { ReactNode } from "react";

import { useAuth } from "@/components/auth-provider";
import {
  AccountHistoryIcon,
  CreditGemIcon,
  DetectScanIcon,
  NaturalizerLogoMark,
  RewriteSparkIcon,
  StudioHomeIcon,
  WalletBillingIcon,
} from "@/components/brand-icons";
import { useSite } from "@/components/providers";
import { LanguageToggle, ThemeToggle } from "@/components/site-controls";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { cn } from "@/lib/utils";

const APP_ROUTE_PREFIXES = [
  "/dashboard",
  "/detector",
  "/rewriter",
  "/billing",
  "/account",
];

function isAppRoute(pathname: string) {
  return APP_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function userInitial(email: string) {
  const ch = email.trim()[0];
  return ch ? ch.toUpperCase() : "U";
}

function userDisplayName(email: string) {
  return email.split("@")[0] || email;
}

/**
 * Dual-mode layout chrome:
 * - Logged-in users on app routes (/detector, /rewriter, /billing, /account)
 *   get a refined Apple × Google Tool-First App Shell (frosted 240px left sidebar,
 *   bespoke duotone SVG icons, ambient aurora canvas, compact mobile tab bar).
 * - Logged-out visitors (or users explicitly viewing /?home=1, /terms, /privacy)
 *   get the marketing SiteHeader + SiteFooter.
 */
export function SiteShell({
  initialSignedIn,
  children,
}: {
  initialSignedIn: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale } = useSite();
  const { user, loading, logout } = useAuth();
  const zh = locale === "zh";

  const signedIn = loading ? initialSignedIn : Boolean(user);
  const useWorkspaceShell = signedIn && isAppRoute(pathname);

  if (!useWorkspaceShell) {
    return (
      <>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
      </>
    );
  }

  const workspaceNav = [
    {
      href: "/dashboard",
      label: zh ? "工作台總覽" : "Studio Home",
      shortLabel: zh ? "總覽" : "Home",
      cost: "",
      icon: StudioHomeIcon,
    },
    {
      href: "/detector",
      label: zh ? "AI 風險預檢" : "AI Pre-screen",
      shortLabel: zh ? "預檢" : "Detect",
      cost: zh ? "1點" : "1 cr",
      icon: DetectScanIcon,
    },
    {
      href: "/rewriter",
      label: zh ? "自動降 AI 改寫" : "Auto Rewriter",
      shortLabel: zh ? "改寫" : "Rewrite",
      cost: zh ? "5點" : "5 cr",
      icon: RewriteSparkIcon,
    },
  ];

  const accountNav = [
    {
      href: "/account",
      label: zh ? "個人中心與紀錄" : "Account & History",
      shortLabel: zh ? "帳戶" : "Account",
      icon: AccountHistoryIcon,
    },
    {
      href: "/billing",
      label: zh ? "點數儲值" : "Credits",
      shortLabel: zh ? "儲值" : "Credits",
      icon: WalletBillingIcon,
    },
  ];

  // Keep 4 crisp mobile bottom tabs (credits pill in top header opens /billing)
  const mobileTabs = [
    workspaceNav[0],
    workspaceNav[1],
    workspaceNav[2],
    accountNav[0],
  ];

  async function handleLogout() {
    await logout();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop fixed frosted left sidebar (240px) */}
      <aside
        aria-label={zh ? "工作區導覽" : "Workspace navigation"}
        className="surface-glass fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border/70 dark:border-white/[0.07] lg:flex"
      >
        {/* Brand header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border/60 px-4 dark:border-white/[0.06]">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 text-[15.5px] font-semibold tracking-[-0.02em] text-foreground transition-opacity hover:opacity-90"
          >
            <NaturalizerLogoMark className="h-7 w-7 shadow-[0_2px_8px_rgba(22,104,243,0.3)]" />
            <span>Naturalizer</span>
          </Link>
          <span className="rounded-full border border-primary/15 bg-primary/[0.08] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-primary">
            STUDIO
          </span>
        </div>

        {/* Navigation groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          <div>
            <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/75">
              {zh ? "工作台" : "Workspace"}
            </p>
            <div className="space-y-1">
              {workspaceNav.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center justify-between rounded-xl px-2.5 py-2 text-[13.5px] transition-all duration-150",
                      active
                        ? "bg-card font-medium text-foreground shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-border/80 dark:bg-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:ring-white/[0.08]"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground dark:hover:bg-white/[0.04]"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-[18px] w-[18px]" />
                      <span>{item.label}</span>
                    </span>
                    {item.cost ? (
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 font-mono text-[10px] tabular-nums",
                          active
                            ? "bg-primary/10 font-medium text-primary"
                            : "bg-muted/80 text-muted-foreground"
                        )}
                      >
                        {item.cost}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/75">
              {zh ? "帳戶" : "Account"}
            </p>
            <div className="space-y-1">
              {accountNav.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] transition-all duration-150",
                      active
                        ? "bg-card font-medium text-foreground shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-border/80 dark:bg-white/[0.08] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:ring-white/[0.08]"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground dark:hover:bg-white/[0.04]"
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Bottom pinned Credits Card + Controls + User Profile */}
        <div className="shrink-0 space-y-2.5 border-t border-border/60 p-3 dark:border-white/[0.06]">
          {/* Elevated Credits wallet card */}
          <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-br from-card via-card to-primary/[0.06] p-3.5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] dark:border-white/[0.08] dark:from-white/[0.04] dark:via-white/[0.02] dark:to-primary/[0.14]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <CreditGemIcon className="h-3.5 w-3.5" />
                {zh ? "可用點數" : "Credits"}
              </span>
              <Link
                href="/billing"
                className="inline-flex items-center gap-0.5 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-medium text-primary-foreground shadow-[0_2px_6px_rgba(22,104,243,0.3)] transition-all hover:brightness-110"
              >
                <Plus className="h-3 w-3" />
                {zh ? "儲值" : "Top up"}
              </Link>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-foreground">
                {user ? user.credits : "—"}
              </span>
              <span className="text-xs text-muted-foreground">
                {zh ? "點" : "credits"}
              </span>
            </div>
            {user &&
              user.credits === 0 &&
              (user.freeTeaserRemaining ?? 0) > 0 && (
                <p className="mt-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  {zh
                    ? `另餘 ${user.freeTeaserRemaining} 次免費基礎預檢`
                    : `${user.freeTeaserRemaining} free basic scans left`}
                </p>
              )}
          </div>

          {/* Utility row: Language, Theme, View Showcase & Marketing Home */}
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-1">
              <LanguageToggle />
              <ThemeToggle />
            </div>
            <div className="flex items-center gap-1">
              <Link
                href="/showcase"
                className="rounded-lg px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title={zh ? "查看互動實測展示" : "View interactive showcase"}
              >
                {zh ? "實測" : "Proof"}
              </Link>
              <Link
                href="/?home=1"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title={zh ? "查看產品官網" : "View landing page"}
              >
                <span>{zh ? "官網" : "Site"}</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* User row */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-card/80 px-2.5 py-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-white/[0.07] dark:bg-white/[0.03]">
            <Link
              href="/account"
              className="flex min-w-0 flex-1 items-center gap-2.5 hover:opacity-90"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-indigo-600 text-[11px] font-semibold text-white shadow-[0_2px_6px_rgba(22,104,243,0.3)]">
                {user ? userInitial(user.email) : "…"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-foreground">
                  {user ? userDisplayName(user.email) : zh ? "載入中" : "Loading"}
                </p>
                {user?.isEduHk ? (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                    <GraduationCap className="h-2.5 w-2.5" />
                    .edu.hk
                  </span>
                ) : (
                  <p className="truncate text-[10px] text-muted-foreground">
                    {user?.email ?? ""}
                  </p>
                )}
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title={zh ? "登出" : "Sign out"}
              aria-label={zh ? "登出" : "Sign out"}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile compact frosted top bar (< lg) */}
      <header className="surface-glass sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border/70 px-4 dark:border-white/[0.07] lg:hidden">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-[15.5px] font-semibold tracking-[-0.02em] text-foreground"
        >
          <NaturalizerLogoMark className="h-6 w-6" />
          <span>Naturalizer</span>
        </Link>
        <div className="flex items-center gap-1.5">
          <Link
            href="/billing"
            className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
          >
            <CreditGemIcon className="h-3.5 w-3.5" />
            <span className="font-mono tabular-nums">
              {user ? user.credits : "—"}
            </span>
            <span className="text-muted-foreground">{zh ? "點" : "cr"}</span>
          </Link>
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      {/* Main workspace canvas — clean solid Apple/Google surface */}
      <main
        id="main-content"
        className="min-h-screen bg-background pb-20 lg:pl-60 lg:pb-12"
      >
        {children}
      </main>

      {/* Mobile fixed frosted 4-tab bottom navigation bar (< lg) */}
      <nav
        aria-label={zh ? "底部導覽" : "Bottom navigation"}
        className="surface-glass fixed inset-x-0 bottom-0 z-50 border-t border-border/80 dark:border-white/[0.08] lg:hidden"
      >
        <div className="grid grid-cols-4 pb-[env(safe-area-inset-bottom)]">
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
