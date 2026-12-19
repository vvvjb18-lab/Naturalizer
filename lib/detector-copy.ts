import type { Locale } from "@/lib/i18n";

export const detectorCopy = {
  zh: {
    nav: "AI 檢測",
    promo: {
      eyebrow: "服務二 · 臨時測試版",
      title: "Turnitin <20% 機率預檢：先看風險，再決定怎麼改。",
      description:
        "獨立的本地 Turnitin 機率預測器：上傳 DOCX / PDF / TXT，10–30 秒估算落入 <20%、0% 與 100% 區間的機率。正式定價 HK$3/次，臨時測試期間免費；統計分流參考，不代表 Turnitin 官方分數。",
      cta: "體驗 AI 檢測（測試版）",
      note: "PDF / DOCX / TXT · 常駐約 10–30 秒 · 檔案不存入資料庫",
    },
    page: {
      eyebrow: "AI 檢測 · 臨時測試版",
      title: "Turnitin <20% 機率預檢（測試預覽）",
      description:
        "本工具採用本地 6 模型格式無關集成（無 PDF 斷行偏差）＋ Stage A 與雙微調 XLM-R 高危否決護欄，輸出 Turnitin 報告的三個機率：0%、<20%、100%。現為臨時測試版（尚未正式上線），結果為統計分流參考，不代表 Turnitin 官方分數。",
      privacy:
        "檔案只送到自架推理 API 處理，完成後暫存檔立即刪除；本站不將論文內容寫入資料庫。",
      privacyShort: "只送到自架 API",
      serviceNote:
        "服務一：全自動降 AI 學術改寫——只改高風險段落，鎖定數字、APA 引用與原 Word 排版，3–8 分鐘完成（測試期間免費）。",
      serviceCta: "直接試用自動降 AI 改寫",
    },
    form: {
      fileTab: "上載檔案",
      textTab: "貼上文字",
      dropTitle: "拖放論文到這裡",
      dropSub: "或點擊選擇 · PDF / DOCX / TXT · 上限 4 MB",
      fileHint:
        "請放論文本體，不要放 Turnitin 報告 PDF；報告封面與頁碼會影響特徵。",
      textPlaceholder: "把論文貼在這裡……",
      chars: "字",
      submit: "開始檢測",
      submitting: "檢測中",
      emptyFile: "請先選擇檔案",
      emptyText: "請先貼上論文",
      tooLarge: "檔案超過 4 MB 上限",
      unsupported: "只支援 PDF、DOCX、TXT",
      remove: "移除",
      statusIdle: "等待輸入",
      statusQueued: "已排隊，等待 inference worker…",
      statusRunning: "分析中",
      statusDone: "完成",
      statusError: "未能完成",
      elapsed: "已用",
    },
    result: {
      title: "三概率輸出",
      verdictLow: "偏向 <20%",
      verdictLowText: "P(<20%) ≥ 0.5；這是 triage，不代表精確 0%。",
      verdictHigh: "偏向 100%",
      verdictHighText: "P(100%) ≥ 0.5；屬高風險讀數，但 100% 樣本少，只宜作 risk score。",
      verdictMid: "20–99% 區間",
      verdictMidText: "P(<20%) < 0.5 且 P(100%) < 0.5，模型傾向 Turnitin 下限較高。",
      zero: "0%",
      zeroSub: "精確零",
      zeroDesc: "P(Turnitin 報告 = 0%)",
      low: "<20%",
      lowSub: "低分區",
      lowDesc: "P(Turnitin 報告 < 20%)",
      high: "100%",
      highSub: "滿分",
      highDesc: "P(Turnitin 報告 = 100%)",
      midLow: "1–19%",
      midLowNote: "P(<20) − P(0)",
      midHigh: "20–99%",
      midHighNote: "其餘區間",
      v2: "v2 score",
      length: "文本長度",
      sentences: "句",
      time: "分析耗時",
      seconds: "秒",
      readMore: "怎樣解讀這些概率？",
      readMoreBody:
        "P(<20%) 是最可用的 triage 頭：它包含 0% 與 1–19%。P(0%) 與 P(100%) 的訓練樣本很少，現階段只宜作 diagnostic / risk score，不應當成精確的 ground truth。三個值滿足 P(0) ≤ P(<20) 與 P(<20) + P(100) ≤ 1。",
      cta: "風險偏高？試用自動降 AI 改寫",
      ctaBody:
        "全自動定位高風險段落並改寫，鎖定數字、APA 引用與 Word 排版，改完再以獨立模型複查並提供前後對比（臨時測試期間免費）。",
      ctaButton: "前往自動改寫（免費測試）",
    },
    errors: {
      detector_not_configured:
        "檢測服務尚未連接。請在 Vercel 設定 DETECTOR_API_URL，或在本地啟動 inference service。",
      detector_unreachable:
        "暫時未能連接檢測服務，請稍後再試。",
      file_too_large: "檔案太大，請上載 4 MB 以下的 PDF / DOCX / TXT。",
      unsupported_file: "只支援 PDF、DOCX、TXT。",
      empty_text: "請先貼上論文。",
      job_not_found: "找不到這個檢測工作，請重新提交。",
      upstream_error: "檢測服務出錯，請稍後再試。",
      timeout: "檢測超時，請稍後再試或改用較短的文章。",
      generic: "未能完成檢測，請稍後再試。",
    },
  },
  en: {
    nav: "AI check",
    promo: {
      eyebrow: "Service 2 · Temporary Test",
      title: "Turnitin <20% probability pre-screen before you revise.",
      description:
        "Standalone local Turnitin probability estimator: upload a DOCX, PDF, or TXT essay to estimate <20%, 0%, and 100% probabilities in 10–30 seconds. Planned price HK$3/check, free during temporary testing — statistical triage only, not an official Turnitin score.",
      cta: "Try AI Detector (Beta)",
      note: "PDF / DOCX / TXT · ~10–30s warm · not stored in a database",
    },
    page: {
      eyebrow: "AI check · Temporary Test",
      title: "Turnitin <20% Probability Pre-Screen (Beta)",
      description:
        "Runs our local format-invariant 6-model ensemble plus Stage A and dual-XLM-R veto guard to estimate Turnitin <20%, 0%, and 100% probabilities. Temporary test preview — statistical triage only, not an official Turnitin score.",
      privacy:
        "The file is sent only to our self-hosted inference API for processing; the temporary copy is deleted when the job finishes. The site does not write paper content to a database.",
      privacyShort: "Self-hosted API only",
      serviceNote:
        "Service 1: Automated AI-reduction academic rewriting — rewrites only high-risk paragraphs while locking numbers, APA citations, and Word layout (free during testing).",
      serviceCta: "Try the automated rewriter",
    },
    form: {
      fileTab: "Upload a file",
      textTab: "Paste text",
      dropTitle: "Drop your paper here",
      dropSub: "or click to choose · PDF / DOCX / TXT · max 4 MB",
      fileHint:
        "Upload the paper itself, not a Turnitin report PDF; the cover page and page numbers distort the features.",
      textPlaceholder: "Paste your paper here…",
      chars: "characters",
      submit: "Run the check",
      submitting: "Checking",
      emptyFile: "Choose a file first",
      emptyText: "Paste the paper first",
      tooLarge: "The file is over the 4 MB limit",
      unsupported: "Only PDF, DOCX, and TXT are supported",
      remove: "Remove",
      statusIdle: "Waiting for input",
      statusQueued: "Queued for the inference worker…",
      statusRunning: "Analysing",
      statusDone: "Done",
      statusError: "Could not finish",
      elapsed: "Elapsed",
    },
    result: {
      title: "Three probabilities",
      verdictLow: "Leaning <20%",
      verdictLowText: "P(<20%) ≥ 0.5; this is triage, not an exact 0%.",
      verdictHigh: "Leaning 100%",
      verdictHighText: "P(100%) ≥ 0.5; a high-risk reading, but 100% examples are rare, so treat it as a risk score.",
      verdictMid: "20–99% range",
      verdictMidText: "P(<20%) < 0.5 and P(100%) < 0.5, so the model expects a higher Turnitin floor.",
      zero: "0%",
      zeroSub: "exact zero",
      zeroDesc: "P(Turnitin report = 0%)",
      low: "<20%",
      lowSub: "low band",
      lowDesc: "P(Turnitin report < 20%)",
      high: "100%",
      highSub: "full score",
      highDesc: "P(Turnitin report = 100%)",
      midLow: "1–19%",
      midLowNote: "P(<20) − P(0)",
      midHigh: "20–99%",
      midHighNote: "remaining range",
      v2: "v2 score",
      length: "Length",
      sentences: "sentences",
      time: "Analysis time",
      seconds: "s",
      readMore: "How should I read these probabilities?",
      readMoreBody:
        "P(<20%) is the useful triage head: it includes 0% and 1–19%. P(0%) and P(100%) have very few training examples, so use them only as diagnostic or risk signals, not exact ground truth. The three values satisfy P(0) ≤ P(<20) and P(<20) + P(100) ≤ 1.",
      cta: "Need to bring the risk down?",
      ctaBody:
        "Our automated rewriter targets only high-risk paragraphs, locks your numbers, APA citations, and Word layout, and runs an independent before/after check (free during testing).",
      ctaButton: "Try automated rewrite (free test)",
    },
    errors: {
      detector_not_configured:
        "The detector is not connected yet. Set DETECTOR_API_URL in Vercel, or start the inference service locally.",
      detector_unreachable:
        "The detector service is unreachable right now. Please try again shortly.",
      file_too_large: "The file is too large. Upload a PDF / DOCX / TXT under 4 MB.",
      unsupported_file: "Only PDF, DOCX, and TXT are supported.",
      empty_text: "Paste the paper first.",
      job_not_found: "This check could not be found. Please submit it again.",
      upstream_error: "The detector service returned an error. Please try again.",
      timeout: "The check timed out. Try again, or use a shorter document.",
      generic: "The check could not be completed. Please try again.",
    },
  },
} as const;

export function copyFor(locale: Locale) {
  return detectorCopy[locale];
}

export type DetectorText = (typeof detectorCopy)[Locale];
