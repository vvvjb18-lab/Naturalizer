import type { Metadata, Viewport } from "next";

import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Naturalizer｜自動降 AI 學術改寫 · Turnitin 機率預檢（臨時測試版）",
  description:
    "全自動英文學術降 AI 改寫與 Turnitin <20% 機率預檢。首 600 字 HK$25 起、獨立檢測 HK$3/次（臨時測試期間免費）；鎖定數字、APA 引用與 Word 排版，3–8 分鐘自動完成。",
  keywords: [
    "降 AI 改寫",
    "自動學術改寫",
    "Turnitin 機率檢測",
    "AI 檢測",
    "academic rewriting",
    "Turnitin AI probability",
  ],
  openGraph: {
    title: "Naturalizer｜自動降 AI 學術改寫 · Turnitin 機率預檢",
    description:
      "全自動定位高風險段落並改寫，鎖定數字與 APA 引用，改後獨立複查並提供前後對比。臨時測試期間免費體驗。",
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
