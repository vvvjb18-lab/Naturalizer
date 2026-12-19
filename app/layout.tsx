import type { Metadata, Viewport } from "next";

import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Naturalizer｜精準降 AI 風險，原意與排版不動",
  description:
    "全自動英文學術改寫與 Turnitin <20% 機率預檢。鎖定數字與 APA 引用，臨時測試免費；正式方案快檢包 HK$9、單篇 HK$19、學期通關包 HK$29（4,500 字 + 10 次預檢）。",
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
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1120" },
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
