"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Coins,
  ExternalLink,
  GraduationCap,
  LogOut,
  Plus,
  ScanSearch,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";
import type { ReactNode } from "react";

import { useAuth } from "@/components/auth-provider";
import { useSite } from "@/components/providers";
import { LanguageToggle, ThemeToggle } from "@/components/site-controls";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { cn } from "@/lib/utils";

const APP_ROUTE_PREFIXES = ["/detector", "/rewriter", "/billing", "/account"];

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
 *   get a distraction-free Tool-First App Shell (slim 224px left sidebar on desktop,
 *   compact top bar + 4-tab bottom bar on mobile, zero marketing header/footer).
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
      href: "/detector",
      label: zh ? "AI 風險預檢" : "AI Pre-screen",
      shortLabel: zh ? "預檢" : "Detect",
      cost: zh ? "1點" : "1 cr",
      icon: ScanSearch,
    },
    {
      href: "/rewriter",
      label: zh ? "自動降 AI 改寫" : "Auto Rewriter",
      shortLabel: zh ? "改寫" : "Rewrite",
      cost: zh ? "5點" : "5 cr",
      icon: Sparkles,
    },
  ];

  const accountNav = [
    {
      href: "/account",
      label: zh ? "個人中心與紀錄" : "Account & History",
      shortLabel: zh ? "紀錄" : "Account",
      icon: User,
    },
    {
      href: "/billing",
      label: zh ? "點數儲值" : "Credits",
      shortLabel: zh ? "儲值" : "Credits",
      icon: Wallet,
    },
  ];

  const mobileTabs = [...workspaceNav, ...accountNav];

  async function handleLogout() {
    await logout();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop fixed slim left sidebar (224px) */}
      <aside
        aria-label={zh ? "工作區導覽" : "Workspace navigation"}
        className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col border-r border-border/70 bg-card/80 backdrop-blur-sm lg:flex"
      >
        {/* Brand header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border/60 px-4">
          <Link
            href="/detector"
            className="text-[16px] font-semibold tracking-tight text-foreground"
          >
            Naturalizer<span className="text-primary">.</span>
          </Link>
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground">
            STUDIO
          </span>
        </div>

        {/* Navigation groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
          <div>
            <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/75">
              {zh ? "工具" : "Tools"}
            </p>
            <div className="space-y-0.5">
              {workspaceNav.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] transition-colors",
                      active
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active
                            ? "text-primary"
                            : "text-muted-foreground group-hover:text-foreground"
                        )}
                      />
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
                        active
                          ? "bg-primary/15 text-primary"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {item.cost}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/75">
              {zh ? "帳戶" : "Account"}
            </p>
            <div className="space-y-0.5">
              {accountNav.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors",
                      active
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        active
                          ? "text-primary"
                          : "text-muted-foreground group-hover:text-foreground"
                      )}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Bottom pinned Credits Card + Controls + User Profile */}
        <div className="shrink-0 space-y-2.5 border-t border-border/60 p-3">
          {/* Credits wallet card */}
          <div className="rounded-xl border border-border/80 bg-background/85 p-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Coins className="h-3.5 w-3.5 text-amber-500" />
                {zh ? "可用點數" : "Credits"}
              </span>
              <Link
                href="/billing"
                className="inline-flex items-center gap-0.5 rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary transition-colors hover:bg-primary/20"
              >
                <Plus className="h-3 w-3" />
                {zh ? "儲值" : "Top up"}
              </Link>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1">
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
                <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                  {zh
                    ? `另餘 ${user.freeTeaserRemaining} 次免費基礎預檢`
                    : `${user.freeTeaserRemaining} free basic scans left`}
                </p>
              )}
          </div>

          {/* Utility row: Language, Theme, View Marketing Home */}
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-1">
              <LanguageToggle />
              <ThemeToggle />
            </div>
            <Link
              href="/?home=1"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title={zh ? "查看產品官網" : "View landing page"}
            >
              <span>{zh ? "官網" : "Site"}</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          {/* User row */}
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-background/60 px-2.5 py-2">
            <Link
              href="/account"
              className="flex min-w-0 flex-1 items-center gap-2 hover:opacity-90"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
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
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile compact top bar (< lg) */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border/70 bg-background/90 px-4 backdrop-blur lg:hidden">
        <Link
          href="/detector"
          className="text-[16px] font-semibold tracking-tight text-foreground"
        >
          Naturalizer<span className="text-primary">.</span>
        </Link>
        <div className="flex items-center gap-1.5">
          <Link
            href="/billing"
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground"
          >
            <Coins className="h-3.5 w-3.5 text-amber-500" />
            <span className="font-mono tabular-nums">
              {user ? user.credits : "—"}
            </span>
            <span className="text-muted-foreground">{zh ? "點" : "cr"}</span>
          </Link>
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      {/* Main workspace canvas */}
      <main
        id="main-content"
        className="min-h-screen pb-20 lg:pl-56 lg:pb-10"
      >
        {children}
      </main>

      {/* Mobile fixed 4-tab bottom navigation bar (< lg) */}
      <nav
        aria-label={zh ? "底部導覽" : "Bottom navigation"}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border/80 bg-background/95 backdrop-blur lg:hidden"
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
                  "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
