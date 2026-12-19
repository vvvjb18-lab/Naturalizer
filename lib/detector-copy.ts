import type { Locale } from "@/lib/i18n";

export const detectorCopy = {
  zh: {
    nav: "AI 檢測",
    promo: {
      eyebrow: "交稿前獨立風險審計",
      title: "零入庫風險的 AI 寫作預檢，交稿前先看底牌。",
      description:
        "如同貸款前的無痕預審（Soft Check）：不經第三方帳號、絕不入庫，10–30 秒估算落入 <20% 低風險區的校準機率；1 點／次，開戶即送免費點數。",
      cta: "開始風險預檢",
      note: "PDF / DOCX / TXT · 10–30 秒 · 0 入庫風險",
    },
    page: {
      eyebrow: "交稿前獨立風險審計 · AI 痕跡校準預檢",
      title: "獨立 AI 寫作風險預檢（零入庫）",
      description:
        "專為英文學術論文校準的多模型風險審計引擎：不經第三方帳號、絕不上傳任何資料庫，10–30 秒估算 Turnitin <20% 風險區間分佈與句級異常指標。",
      privacy:
        "全流程於獨立伺服器即時運算，完成後立即清除暫存檔；絕不存入 Turnitin 或任何第三方資料庫。",
      privacyShort: "0 入庫 · 完成即刪",
      serviceNote:
        "風險偏高？可直接銜接自動降 AI 改寫——只改高風險段落，鎖定數字、APA 引用與原排版。",
      serviceCta: "前往自動改寫",
      pillars: [
        {
          title: "0 入庫無痕預檢",
          body: "不借用第三方教師帳號、不寫入任何資料庫，杜絕交功課時變 100% 抄襲的風險。",
        },
        {
          title: "學術基準實證校準",
          body: "以真實高分人類論文與官方 <20% 門檻進行統計校準，並設雙重高危否決護欄防漏報。",
        },
        {
          title: "多維度風險診斷",
          body: "輸出三區間機率分佈與句級風險指數，清楚區分「安全、邊界、高危」三種狀態。",
        },
      ],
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
      title: "風險審計報告",
      verdictLow: "低風險區間（偏向 <20%）",
      verdictLowText:
        "模型評估落入 <20% 低風險區間的機率 ≥ 50%，整體行文特徵貼近自然學術寫作。",
      verdictHigh: "高風險警示（偏向滿分區）",
      verdictHighText:
        "偵測到明顯的機械生成特徵，建議先針對高風險段落改寫後再交稿。",
      verdictMid: "中度風險（20–99% 警戒區）",
      verdictMidText:
        "部分段落帶有可辨識的 AI 寫作訊號，建議優先處理高風險段落以拉開安全邊際。",
      zero: "0% 區間",
      zeroSub: "極低痕跡",
      zeroDesc: "落入 0% 區間的校準機率",
      low: "<20% 安全區",
      lowSub: "核心安全指標",
      lowDesc: "落入 <20% 低風險區的校準機率",
      high: "高危滿分區",
      highSub: "高風險訊號",
      highDesc: "落入高危區間的風險機率",
      midLow: "1–19% 區間",
      midLowNote: "輕微訊號",
      midHigh: "20–99% 區間",
      midHighNote: "警戒區機率",
      v2: "句級風險指數",
      length: "分析字數",
      sentences: "句",
      time: "審計耗時",
      seconds: "秒",
      readMore: "報告校準方法與使用邊界",
      readMoreBody:
        "本報告由獨立多模型集成產生，專門針對英文學術寫作的「<20% 低風險門檻」進行統計校準：P(<20%) 為核心安全指標（涵蓋 0% 與 1–19% 區間），P(高危) 用於標記明顯機械生成特徵。本工具為獨立第三方交稿前風險審計，與 Turnitin LLC 無官方關聯，輸出為統計校準評估而非院校官方報告。",
      cta: "風險偏高？直接用自動降 AI 改寫",
      ctaBody:
        "全自動定位高風險段落並改寫，鎖定數字、APA 引用與 Word 排版，改完再以獨立模型複查並提供前後對比。",
      ctaButton: "前往自動改寫",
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
      eyebrow: "Pre-Submission Risk Audit",
      title: "Zero-repository AI risk pre-screen before you submit.",
      description:
        "Like a soft credit check before applying: never touches external repositories, calibrated for the <20% low-risk threshold in 10–30s. 1 credit/check with free welcome credits.",
      cta: "Run Risk Audit",
      note: "PDF / DOCX / TXT · 10–30s · Zero repository risk",
    },
    page: {
      eyebrow: "Pre-Submission AI Risk Audit · Calibrated Engine",
      title: "Independent AI Risk Pre-Screen (Zero Repository)",
      description:
        "Calibrated multi-model risk audit for English academic drafts: zero third-party repository uploads, estimating <20% risk-band probabilities and sentence-level signals in 10–30s.",
      privacy:
        "Processed strictly on our independent server and deleted immediately after scoring — never submitted to Turnitin or any database.",
      privacyShort: "Zero repo · Auto-deleted",
      serviceNote:
        "Risk too high? Hand it straight to our automated rewriter — revises only high-risk paragraphs while locking numbers, APA citations, and Word layout.",
      serviceCta: "Open AI Rewriter",
      pillars: [
        {
          title: "Zero-Repository Soft Check",
          body: "No shared instructor accounts and no database storage — zero risk of self-plagiarism flags.",
        },
        {
          title: "Calibrated Academic Benchmarks",
          body: "Statistically calibrated around the <20% threshold with low false positives on human essays and a dual high-risk veto guard.",
        },
        {
          title: "Multi-Signal Risk Audit",
          body: "Reports probability bands alongside sentence-level intensity so you see safe, borderline, and high-risk states clearly.",
        },
      ],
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
      title: "Risk Audit Report",
      verdictLow: "Low-Risk Band (Leaning <20%)",
      verdictLowText:
        "Calibrated probability of landing under 20% is ≥ 50%. Writing signals align closely with natural academic prose.",
      verdictHigh: "High-Risk Alert",
      verdictHighText:
        "Strong machine-generated patterns detected. We recommend rewriting the highest-risk paragraphs before submission.",
      verdictMid: "Moderate Risk (20–99% Watch Band)",
      verdictMidText:
        "Several paragraphs carry noticeable AI signals. Targeted revision is recommended to widen your safety margin.",
      zero: "0% Band",
      zeroSub: "minimal trace",
      zeroDesc: "Calibrated probability of landing at 0%",
      low: "<20% Safe Band",
      lowSub: "primary metric",
      lowDesc: "Calibrated probability of landing under 20%",
      high: "High-Risk Band",
      highSub: "alert signal",
      highDesc: "Probability of landing in the high-risk band",
      midLow: "1–19% Band",
      midLowNote: "mild signal",
      midHigh: "20–99% Band",
      midHighNote: "watch band",
      v2: "Sentence Risk Index",
      length: "Words Analysed",
      sentences: "sentences",
      time: "Audit Time",
      seconds: "s",
      readMore: "Calibration methodology & boundaries",
      readMoreBody:
        "This report is produced by an independent multi-model ensemble calibrated around the <20% low-risk threshold for English academic writing. P(<20%) is the primary safety metric (covering 0% and 1–19%), while the high-risk signal flags strong machine-generation patterns. Naturalizer is an independent pre-submission audit tool, not affiliated with Turnitin LLC, and does not replace an official institutional report.",
      cta: "Risk too high? Rewrite high-risk paragraphs automatically",
      ctaBody:
        "Our automated rewriter targets only high-risk paragraphs, locks your numbers, APA citations, and Word layout, and runs an independent before/after check.",
      ctaButton: "Open AI Rewriter",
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
