import type { Metadata } from "next";

import { ShowcaseClient } from "@/components/showcase/showcase-client";

export const metadata: Metadata = {
  title: "實測與技術實力｜Naturalizer",
  description:
    "互動體驗 Naturalizer AI 風險預檢與五階段自動改寫引擎，對照去識別化官方 Turnitin 實測報告與事實鎖定效果。",
};

export default function ShowcasePage() {
  return <ShowcaseClient />;
}
