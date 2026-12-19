import { SiteShell } from "@/components/app-shell";
import { getCurrentUser } from "@/lib/billing/session";

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const initialSignedIn = Boolean(getCurrentUser());

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:shadow-md focus:ring-2 focus:ring-ring"
      >
        跳至主要內容 / Skip to content
      </a>
      <SiteShell initialSignedIn={initialSignedIn}>{children}</SiteShell>
    </>
  );
}
