import type { Locale } from "@/lib/i18n";

export const detectorCopy = {
  zh: {
    nav: "AI 檢測",
    promo: {
      eyebrow: "獨立工具 · 免費測試",
      title: "改寫前，先測 Turnitin 風險。",
      description:
        "上傳 PDF、DOCX 或 TXT，10–30 秒估算落入 <20% 的本地機率；正式價 HK$9 / 5 次（單次 HK$2），測試期免費。",
      cta: "免費試用預檢",
      note: "PDF / DOCX / TXT · 10–30 秒 · 不入庫",
    },
    page: {
      eyebrow: "Turnitin 機率預檢",
      title: "Turnitin <20% 機率預檢",
      description:
        "本地多模型 10–30 秒估算 0%、<20%、100% 機率；屬統計參考而非官方分數，臨時測試免費。",
      privacy:
        "檔案只在自架伺服器即時運算，完成後立即刪除；絕不入庫或寫入資料庫。",
      privacyShort: "自架運算 · 不入庫",
      serviceNote:
        "風險偏高？交給自動降 AI 改寫器——只改高風險段，鎖定數字、APA 引用與原排版（測試期免費）。",
      serviceCta: "前往自動改寫",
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
      auth_required: "請先到「點數儲值」頁面登入帳戶（註冊即送免費點數）。",
      insufficient_credits: "點數不足，請先到「點數儲值」頁面充值或使用兌換碼。",
      upstream_error: "檢測服務出錯，請稍後再試。",
      timeout: "檢測超時，請稍後再試或改用較短的文章。",
      generic: "未能完成檢測，請稍後再試。",
    },
  },
  en: {
    nav: "AI check",
    promo: {
      eyebrow: "Standalone Tool · Free Test",
      title: "Pre-screen Turnitin risk before you rewrite.",
      description:
        "Upload PDF, DOCX, or TXT for a 10–30s local <20% probability estimate. Launch HK$9 for 5 checks (HK$2 single) — free during testing.",
      cta: "Try AI Pre-screen",
      note: "PDF / DOCX / TXT · 10–30s · Never stored",
    },
    page: {
      eyebrow: "Turnitin Pre-Screen",
      title: "Turnitin <20% Probability Pre-Screen",
      description:
        "Local multi-model estimate of 0%, <20%, and 100% probabilities in 10–30s — statistical triage only, free during testing.",
      privacy:
        "Processed only on our self-hosted server and deleted right after scoring. Never stored in a database.",
      privacyShort: "Self-hosted · Auto-deleted",
      serviceNote:
        "Risk too high? Let the automated rewriter revise only high-risk paragraphs while locking citations and Word layout (free in testing).",
      serviceCta: "Open AI Rewriter",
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
      auth_required: "Please sign in on the Credits page first (free welcome credits included).",
      insufficient_credits: "Not enough credits. Please top up or redeem a code on the Credits page.",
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
