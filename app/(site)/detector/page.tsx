import type { Metadata } from "next";

import { DetectorClient } from "@/components/detector/detector-client";

export const metadata: Metadata = {
  title: "AI 檢測｜Turnitin 三概率工具｜Naturalizer",
  description:
    "免費本地 AI 檢測工具：上載 PDF、DOCX 或貼上文字，取得 Turnitin 0%、<20%、100% 三個概率。由 Naturalizer 提供，文件不存入資料庫。",
  alternates: { canonical: "/detector" },
  openGraph: {
    title: "AI 檢測｜Turnitin 三概率工具",
    description:
      "上載論文，取得 Turnitin 0%、<20%、100% 三個概率。統計估計，不是 Turnitin 官方分數。",
    type: "website",
    locale: "zh_HK",
    siteName: "Naturalizer",
  },
};

export default function DetectorPage() {
  return <DetectorClient />;
}
