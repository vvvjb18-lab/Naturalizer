import type { Metadata } from "next";

import { AccountClient } from "@/components/account/account-client";

export const metadata: Metadata = {
  title: "個人中心與點數明細｜Naturalizer",
  description:
    "查看你的 Naturalizer 點數餘額、免費體驗額度、邀請紀錄與完整收支明細。",
  alternates: { canonical: "/account" },
};

export default function AccountPage() {
  return <AccountClient />;
}
