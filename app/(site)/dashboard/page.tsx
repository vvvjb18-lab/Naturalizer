import { redirect } from "next/navigation";

import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { getCurrentUser } from "@/lib/billing/session";

export const metadata = {
  title: "工作台總覽｜Naturalizer Studio",
  description: "快速啟動 AI 風險預檢與自動降 AI 改寫，檢視點數錢包與最近紀錄。",
};

export default function DashboardPage() {
  if (!getCurrentUser()) {
    redirect("/billing");
  }
  return <DashboardClient />;
}
