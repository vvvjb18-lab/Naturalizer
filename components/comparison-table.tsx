"use client";

import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";

import { useSite } from "@/components/providers";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";

const rowsZh = [
  {
    label: "單次成本",
    ours: "HK$0.9–HK$2 / 次（點數包低至 HK$9）",
    others: "HK$20–HK$45 / 次",
  },
  {
    label: "入庫風險",
    ours: "物理級 0 入庫（本地獨立運算，完畢即刪）",
    others: "依賴第三方教師帳號，誤設即變 100% 抄襲",
  },
  {
    label: "出結果時間",
    ours: "10–30 秒即時出報告",
    others: "5–30 分鐘（高峰期或人工核對截圖更久）",
  },
  {
    label: "點數有效期",
    ours: "180 日跨學期有效 · 買多真省 49%",
    others: "常見 3–7 日過期，且多買常無折扣",
  },
  {
    label: "系統異常保障",
    ours: "後端報錯自動全額退回點數",
    others: "多數寫明不設退款或需找客服申訴",
  },
  {
    label: "測完高危後續",
    ours: "一鍵銜接局部降 AI 改寫＋鎖定 APA 與排版",
    others: "只給報告，高危段落仍要自己硬改",
  },
];

const rowsEn = [
  {
    label: "Cost per check",
    ours: "HK$0.9–HK$2 / check (packs from HK$9)",
    others: "HK$20–HK$45 / check",
  },
  {
    label: "Repository risk",
    ours: "Zero repository risk (independent server, auto-deleted)",
    others: "Relies on third-party instructor accounts",
  },
  {
    label: "Turnaround",
    ours: "10–30 seconds automated",
    others: "5–30+ minutes (often waiting for manual review)",
  },
  {
    label: "Credit validity",
    ours: "180 days across the semester · Save 49%",
    others: "Often expires in 3–7 days with no bulk discount",
  },
  {
    label: "Error protection",
    ours: "Automatic full credit refund on system failure",
    others: "Strict no-refund policies",
  },
  {
    label: "Next step if risky",
    ours: "One-click targeted AI rewrite with locked citations",
    others: "Report only — you still rewrite everything manually",
  },
];

/**
 * Transparent positioning comparison: explains why an independent, zero-repo
 * pre-screen + automated rewriter complements (not impersonates) Turnitin.
 */
export function ComparisonTable() {
  const { locale } = useSite();
  const zh = locale === "zh";
  const rows = zh ? rowsZh : rowsEn;

  return (
    <section className="border-b border-border/60 bg-muted/40">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-24">
        <SectionHeading
          eyebrow={zh ? "為何選擇獨立校準預檢" : "Why Independent Pre-Screen"}
          title={
            zh
              ? "交稿前的無痕預審，不必每次花 HK$45 冒險。"
              : "A zero-repository soft check — without paying HK$45 every run."
          }
          description={
            zh
              ? "我們不是山寨官方報告，而是讓你低成本、0 入庫先看清 Turnitin <20% 風險並直接改到安全的工具。"
              : "Not an official report impersonator — a fast, zero-repo calibration check built to help you revise safely before submission."
          }
        />

        <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs">
                <tr>
                  <th className="w-[22%] px-5 py-3.5 font-medium text-muted-foreground">
                    {zh ? "比較項目" : "Criteria"}
                  </th>
                  <th className="w-[41%] bg-primary/[0.06] px-5 py-3.5 font-semibold text-primary">
                    Naturalizer（{zh ? "獨立校準預檢＋自動改寫" : "Soft Check + Rewriter"}）
                  </th>
                  <th className="w-[37%] px-5 py-3.5 font-medium text-muted-foreground">
                    {zh ? "坊間第三方代查帳號" : "Third-Party Reseller Checks"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => (
                  <tr key={row.label}>
                    <td className="px-5 py-4 font-medium text-foreground">
                      {row.label}
                    </td>
                    <td className="bg-primary/[0.02] px-5 py-4 text-foreground">
                      <span className="inline-flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{row.ours}</span>
                      </span>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      <span className="inline-flex items-start gap-2">
                        <Minus
                          className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60"
                          aria-hidden="true"
                        />
                        <span>{row.others}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
            {zh
              ? "透明聲明：Naturalizer 為獨立第三方校準引擎，與 Turnitin LLC 無官方關聯；適合交稿前高頻安全預檢與改寫，最終成績與官方報告以院校系統為準。"
              : "Transparency note: Naturalizer is an independent third-party calibration tool and is not affiliated with Turnitin LLC. Final official reports remain subject to your institution."}
          </p>
          <Button asChild size="sm" className="shrink-0 rounded-full">
            <Link href="/billing">
              {zh ? "開戶領取免費體驗點數" : "Claim free welcome credits"}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
