import type { Metadata, Viewport } from "next";

import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Naturalizer｜精準降 AI 風險，原意與排版不動",
  description:
    "零入庫 Turnitin 逐句風險預檢與全自動英文學術降 AI 改寫。開戶即送體驗點，一次買斷 HK$38 / HK$68 / HK$128，未達標自動退點保障。",
  keywords: [
    "降 AI 改寫",
    "自動學術改寫",
    "Turnitin 機率檢測",
    "AI 檢測",
    "academic rewriting",
    "Turnitin AI probability",
  ],
  openGraph: {
    title: "Naturalizer｜精準降 AI 風險，原意與排版不動",
    description:
      "全自動英文學術改寫與 Turnitin 機率預檢，鎖定數字與引用，臨時測試免費體驗。",
    type: "website",
    locale: "zh_HK",
    alternateLocale: ["en_HK"],
    siteName: "Naturalizer",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F7FA" },
    { media: "(prefers-color-scheme: dark)", color: "#090B10" },
  ],
  width: "device-width",
  initialScale: 1,
};

/**
 * Global shell. The inline script applies a saved theme before paint so a
 * dark-mode visitor never sees a white flash while React hydrates.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant-HK" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+TC:wght@400;500;600;700&display=swap"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("naturalizer-theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
