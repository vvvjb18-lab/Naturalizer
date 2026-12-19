export interface LegalSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDocument {
  title: string;
  eyebrow: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  contactTitle: string;
  contactText: string;
  contactCta: string;
  back: string;
}

const zhTerms: LegalDocument = {
  title: "服務條款",
  eyebrow: "法律文件",
  updated: "最後更新：2026 年 12 月 20 日",
  intro:
    "本條款適用於 Naturalizer 提供的自動降 AI 學術改寫及 Turnitin 機率預檢軟件服務。使用本網站或提交檔案，即表示你已閱讀並同意本條款及私隱政策。",
  sections: [
    {
      title: "1. 服務性質與範圍",
      paragraphs: [
        "Naturalizer 提供全自動軟件服務，包括：(1) 針對高風險段落的英文學術降 AI 改寫與事實/引用/排版核對；(2) 本地多模型集成的 Turnitin 機率預檢。整個處理流程由軟件自動執行，不涉及人手代寫或人工審閱。",
        "本服務只處理你已完成的稿件，不提供代寫、代做、數據捏造或轉讓學術成果。",
      ],
    },
    {
      title: "2. 臨時測試與正式定價",
      paragraphs: [
        "本網站目前處於尚未正式上線的臨時測試階段：測試期間免費體驗，不收取任何費用；自動改寫設單次 1,200 字上限，服務可用性、排隊時間及功能可能隨時調整或暫停。",
        "本服務採用不按字數跳錶的定額點數制（1 點＝1 次全篇逐句高亮預檢；5 點＝1 篇全自動改寫）。點數充值包為：單篇救急包 HK$38（7 點）、雙篇無憂包 HK$68（15 點，首充送 2 點）、期末衝刺包 HK$128（32 點，首充送 3 點），全部一次買斷、180 日有效、絕不自動續費。若自動改寫未達 <20% 目標或系統報錯，系統將自動退回保障點數。",
      ],
    },
    {
      title: "3. 處理時間與系統限制",
      paragraphs: [
        "獨立 AI 預檢一般約 10–30 秒完成；自動改寫一般約 3–8 分鐘完成，視稿件長度及排隊情況而定。由於本服務為自動化軟件運算，我們不設固定時效保證，亦不對排隊或連線中斷承擔賠償責任。",
      ],
    },
    {
      title: "4. 取消與退款（正式收費後適用）",
      paragraphs: [
        "臨時測試期間不收費。日後正式啟用收費後：",
      ],
      bullets: [
        "任務開始運算前取消或因系統故障未能產出結果：退還該次已支付費用。",
        "已完成運算並產出改寫檔案或檢測數據的自動化服務：因屬即時消耗算力之數碼服務，一般不設退款。",
        "本安排不影響你按香港法律享有的不可排除權利。",
      ],
    },
    {
      title: "5. 學術誠信與不保證結果",
      paragraphs: [
        "本服務只提供自動化文字表達調整與本地統計機率估算，不是學術判斷或成績保證。你須確保提交的稿件由你本人完成，並遵守所屬院校的學術誠信規則。",
        "改寫前後的風險數值均由本地統計模型估算，並非 Turnitin 官方分數。我們不保證任何成績、錄取、發表結果或任何第三方 AI 檢測工具（包括 Turnitin）的分數。提交前請自行閱讀並核對全文、數據及引用。",
      ],
    },
    {
      title: "6. 與 Turnitin 無關聯聲明",
      paragraphs: [
        "Naturalizer 為獨立軟件服務，與 Turnitin LLC 並無官方關聯、授權或合作關係；Turnitin® 為 Turnitin LLC 的註冊商標。",
      ],
    },
    {
      title: "7. 你的責任",
      bullets: [
        "確保你擁有提交稿件的權利，並對最終提交的內容、引用與準確性負全責。",
        "保留原稿及備份；我們不會長期儲存或備份你的檔案。",
        "不得提交違法、惡意或含病毒檔案，亦不得濫用介面進行自動化批量攻擊。",
      ],
    },
    {
      title: "8. 知識產權與檔案處理",
      paragraphs: [
        "你保留原稿及改寫後檔案的全部權利。你授予我們有限許可，僅於單次任務運算期間處理你的檔案。",
        "我們不會把你的稿件公開、出售、存入公開資料庫，或用於與本次處理無關的用途。",
      ],
    },
    {
      title: "9. 責任限制",
      paragraphs: [
        "在法律允許的最大範圍內，我們不就成績、學術處分、名譽、利潤或間接損失承擔責任。就每筆付費任務，我們的總責任不超過你為該次任務實際支付的金額。",
        "本條款不排除香港法律下不可排除的消費者權利。",
      ],
    },
    {
      title: "10. 條款變更與適用法律",
      paragraphs: [
        "我們可能不時更新本條款，最新版本會刊載於本頁並更新日期。",
        "本條款受香港特別行政區法律管轄。爭議會先嘗試友好協商；如未能解決，交由香港具管轄權的法院處理。",
      ],
    },
  ],
  contactTitle: "聯絡我們",
  contactText:
    "如對自動改寫、AI 檢測或條款有任何疑問，歡迎透過 WhatsApp 或 Carousell 聯絡我們。",
  contactCta: "在 Carousell 聯絡我們",
  back: "返回首頁",
};

const enTerms: LegalDocument = {
  title: "Terms of Service",
  eyebrow: "Legal",
  updated: "Last updated: 20 December 2026",
  intro:
    "These terms apply to the automated AI-reduction rewriting and Turnitin probability pre-screening software services provided by Naturalizer. By using this site or uploading a file, you agree to these terms and the Privacy Policy.",
  sections: [
    {
      title: "1. Nature and scope of service",
      paragraphs: [
        "Naturalizer provides fully automated software services: (1) targeted English academic AI-reduction rewriting with automated number, APA citation, and Word layout verification; and (2) local multi-model Turnitin probability estimation. Processing is performed automatically by software, with no human ghostwriting or manual review.",
        "The service processes drafts you have already written. We do not provide ghostwriting, complete assignments, or fabricate data.",
      ],
    },
    {
      title: "2. Temporary testing and planned pricing",
      paragraphs: [
        "This website is currently in a temporary pre-launch testing phase: testing is free, no payment is taken, automated rewriting is capped at 1,200 words per run, and uptime or features may change without notice.",
        "This service uses flat per-action credits (1 credit = 1 full highlighted pre-screen; 5 credits = 1 full automated rewrite). Top-up packs are Single Essay Pack HK$38 (7 credits), Two-Essay Pass HK$68 (15 + 2 first-topup bonus), and Final-Week / Group Pack HK$128 (32 + 3 bonus), all one-time purchases valid for 180 days with no auto-renewal. Automatic credit refunds apply if a rewrite fails to reach the <20% target or encounters a system error.",
      ],
    },
    {
      title: "3. Processing time and availability",
      paragraphs: [
        "Standalone AI checks typically complete in 10–30 seconds; automated rewrites typically take 3–8 minutes depending on length and queue depth. Because processing runs on automated compute queues, no fixed turnaround guarantee or delay compensation applies.",
      ],
    },
    {
      title: "4. Cancellation and refunds (once paid billing launches)",
      paragraphs: [
        "No payment is collected during temporary testing. Once paid service launches:",
      ],
      bullets: [
        "If a job fails due to a system error and produces no output, the fee for that job is refunded.",
        "Completed automated jobs that return a rewritten file or probability report consume compute immediately and are generally non-refundable.",
        "Nothing here excludes consumer rights that cannot be excluded under Hong Kong law.",
      ],
    },
    {
      title: "5. Academic integrity and no outcome guarantee",
      paragraphs: [
        "This service provides automated phrasing adjustment and local statistical probability estimates, not academic judgment or grade guarantees. You must ensure the draft is your own work and comply with your institution's academic integrity rules.",
        "Before/after risk numbers are local statistical estimates, not official Turnitin scores. We do not guarantee any grade, admission decision, or third-party AI detector outcome (including Turnitin). Read and verify the full text, figures, and citations before submission.",
      ],
    },
    {
      title: "6. No affiliation with Turnitin",
      paragraphs: [
        "Naturalizer is an independent software service and is not affiliated with, endorsed by, or partnered with Turnitin LLC. Turnitin® is a registered trademark of Turnitin LLC.",
      ],
    },
    {
      title: "7. Your responsibilities",
      bullets: [
        "Confirm you have the right to upload the draft and remain fully responsible for the final content, citations, and submission.",
        "Keep your own backups; we do not provide long-term file storage.",
        "Do not upload unlawful, malicious, or infected files, or abuse the service with automated bulk scraping.",
      ],
    },
    {
      title: "8. Intellectual property and file handling",
      paragraphs: [
        "You retain all rights to your original draft and rewritten output. You grant us a limited licence solely to process the file during the active job.",
        "We do not publish, sell, add to any public repository, or reuse your draft for unrelated purposes.",
      ],
    },
    {
      title: "9. Limitation of liability",
      paragraphs: [
        "To the maximum extent permitted by law, we are not liable for grades, academic discipline, reputation, lost profits, or indirect losses. For any paid job, our total liability will not exceed the fee you paid for that job.",
        "Nothing in these terms excludes consumer rights that cannot be excluded under Hong Kong law.",
      ],
    },
    {
      title: "10. Changes and governing law",
      paragraphs: [
        "We may update these terms from time to time. The latest version will appear on this page with an updated date.",
        "These terms are governed by the laws of the Hong Kong Special Administrative Region.",
      ],
    },
  ],
  contactTitle: "Contact",
  contactText:
    "If you have questions about automated rewriting, AI checks, or these terms, contact us on WhatsApp or Carousell.",
  contactCta: "Contact us on Carousell",
  back: "Back to home",
};

const zhPrivacy: LegalDocument = {
  title: "私隱政策",
  eyebrow: "法律文件",
  updated: "最後更新：2026 年 12 月 20 日",
  intro:
    "本政策說明 Naturalizer 如何處理你上傳的稿件與基本技術紀錄。我們只處理完成單次運算所需的資料，不將你的論文內容存入資料庫，亦不會出售你的資料。",
  sections: [
    {
      title: "1. 我們處理的資料",
      bullets: [
        "你主動上傳至 AI 檢測或自動改寫介面的檔案（PDF / DOCX / TXT）或貼上的文字。",
        "運算完成後產生的統計數據摘要（例如機率值、字數及核對結果）。",
        "基本的系統存取與錯誤紀錄（不包含論文全文），用於維護服務穩定。",
      ],
    },
    {
      title: "2. 檔案處理與自動刪除",
      paragraphs: [
        "AI 檢測任務：檔案只傳送至自架推理伺服器進行即時計算，計算完成後暫存檔會立即刪除；本站不會把論文內容寫入資料庫。",
        "自動改寫任務：上傳的原稿與產生的改寫 DOCX 僅暫存於自架伺服器的工作目錄以供你下載，並於工作完成一段時間後（或服務重啟時）自動清除；介面只回傳統計對比摘要與下載連結。",
      ],
    },
    {
      title: "3. 不入庫與不分享",
      paragraphs: [
        "你的稿件不會被提交至 Turnitin 資料庫，亦不會被公開、出售或用於無關宣傳。除網站託管、傳輸通道及法律強制要求外，我們不會向第三方分享你的資料。",
      ],
    },
    {
      title: "4. Cookie 與本地儲存",
      paragraphs: [
        "本網站僅使用瀏覽器本地儲存記住你的語言（繁中／英文）及深色模式偏好，沒有加入廣告追蹤或第三方分析工具。",
      ],
    },
    {
      title: "5. 安全與你的權利",
      paragraphs: [
        "我們採取合理的存取控制與加密傳輸，但互聯網傳輸無法保證百分之百安全。如對資料處理有任何疑問或查詢，請透過 WhatsApp 或 Carousell 聯絡我們。",
      ],
    },
    {
      title: "6. 政策更新",
      paragraphs: [
        "我們可能隨服務正式上線或功能調整而更新本政策，最新版本會刊載於本頁並更新日期。",
      ],
    },
  ],
  contactTitle: "私隱查詢",
  contactText:
    "如對資料處理有任何疑問，請透過 Carousell 聯絡 @naturalizerplatform。",
  contactCta: "在 Carousell 聯絡我們",
  back: "返回首頁",
};

const enPrivacy: LegalDocument = {
  title: "Privacy Policy",
  eyebrow: "Legal",
  updated: "Last updated: 20 December 2026",
  intro:
    "This policy explains how Naturalizer handles uploaded drafts and basic technical logs. We process only what is needed to run each job, do not store paper text in a database, and never sell your data.",
  sections: [
    {
      title: "1. Data we process",
      bullets: [
        "Files (PDF / DOCX / TXT) or pasted text you submit to the AI detector or automated rewriter.",
        "Numeric summary metrics produced by the job (probabilities, word counts, and verification flags).",
        "Basic server access and error logs (excluding essay text) used to keep the service reliable.",
      ],
    },
    {
      title: "2. File handling and automatic deletion",
      paragraphs: [
        "AI detector jobs: uploaded files are sent only to our self-hosted inference server and the temporary copy is deleted immediately after scoring. Paper text is never written to a database.",
        "Automated rewrite jobs: the uploaded draft and rewritten DOCX are held only in a temporary working directory on our self-hosted server so you can download the output, and are cleared automatically after expiry or restart.",
      ],
    },
    {
      title: "3. No repository submission and no selling",
      paragraphs: [
        "Your draft is never submitted to Turnitin's repository and is never published, sold, or reused for unrelated purposes. Apart from website hosting, transport tunnels, or legal requirements, we do not share your data with third parties.",
      ],
    },
    {
      title: "4. Cookies and local storage",
      paragraphs: [
        "This site uses browser local storage only to remember your language and dark-mode preferences. We do not use advertising trackers or third-party analytics.",
      ],
    },
    {
      title: "5. Security and your rights",
      paragraphs: [
        "We use reasonable access controls and encrypted transport, though no internet transmission is completely risk-free. For privacy enquiries, contact us via WhatsApp or Carousell.",
      ],
    },
    {
      title: "6. Policy updates",
      paragraphs: [
        "We may update this policy as we move from temporary testing to full launch. The latest version will always appear on this page.",
      ],
    },
  ],
  contactTitle: "Privacy enquiries",
  contactText:
    "For privacy questions, contact @naturalizerplatform on Carousell.",
  contactCta: "Contact us on Carousell",
  back: "Back to home",
};

export const termsContent = { zh: zhTerms, en: enTerms } as const;
export const privacyContent = { zh: zhPrivacy, en: enPrivacy } as const;
