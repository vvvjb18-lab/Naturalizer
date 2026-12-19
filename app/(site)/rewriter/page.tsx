import type { Metadata } from "next";

import { RewriterClient } from "@/components/rewriter/rewriter-client";

export const metadata: Metadata = {
  title: "自動降 AI 改寫｜臨時測試版｜Naturalizer",
  description:
    "上傳英文論文（DOCX / TXT），全自動定位高風險段落並改寫，鎖定數字、APA 引用與 Word 排版，改後獨立複查並提供前後對比。臨時測試期間免費體驗。",
  alternates: { canonical: "/rewriter" },
  openGraph: {
    title: "自動降 AI 改寫｜Naturalizer",
    description:
      "全自動降低英文學術論文 AI 痕跡，鎖定事實與引用並附上前後對比。臨時測試期間免費。",
    type: "website",
    locale: "zh_HK",
    siteName: "Naturalizer",
  },
};

export default function RewriterPage() {
  return <RewriterClient />;
}
