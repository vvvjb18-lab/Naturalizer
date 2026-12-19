import type { Metadata } from "next";
import { Suspense } from "react";

import { BillingClient } from "@/components/billing/billing-client";

export const metadata: Metadata = {
  title: "點數儲值與邀請優惠｜Naturalizer",
  description:
    "Naturalizer 點數錢包與自助充值：一次買斷 HK$9 / HK$19 / HK$29，支援 Apple Pay、信用卡、Alipay、WeChat Pay 與兌換碼，邀請好友雙方各得 10 點。",
  alternates: { canonical: "/billing" },
};

export default function BillingPage() {
  return (
    <Suspense>
      <BillingClient />
    </Suspense>
  );
}
