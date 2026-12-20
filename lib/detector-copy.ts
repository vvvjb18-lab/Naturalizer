import type { Locale } from "@/lib/i18n";

export const detectorCopy = {
  zh: {
    nav: "AI 檢測",
    promo: {
      eyebrow: "交稿前獨立預檢",
      title: "交 Paper 前先 Check 邊句高風險，零入庫。",
      description:
        "唔經第三方 Turnitin 帳號、唔入庫。10–30 秒估算 Turnitin <20%、0% 同 100% 區間機率；1 點一次，開戶即送免費點數。",
      cta: "Check Turnitin 風險",
      note: "PDF / DOCX / TXT · 10–30 秒 · 零入庫",
    },
    page: {
      eyebrow: "交稿前獨立預檢 · 唔係官方 Turnitin",
      title: "對照 Turnitin 規則估算嘅 AI 風險預檢（零入庫）",
      description:
        "交上學校系統前先睇一次模擬結果：15 秒出齊三區間機率同逐句高亮，零入庫。如果份稿已經安全，會直接叫你放心交。",
      privacy:
        "全程喺獨立伺服器即時處理，完成即刪暫存檔；唔會送入 Turnitin，亦唔會存落資料庫。",
      privacyShort: "零入庫 · 算完即刪",
      serviceNote:
        "睇到高風險段落？可以直接駁去自動改寫，只改高風險位，鎖死數字、APA 引用同原排版。",
      serviceCta: "前往自動改寫",
      pillars: [
        {
          title: "零入庫，唔怕撞返自己",
          body: "唔借第三方 Turnitin 帳號、唔存檔，唔使驚交功課前自查反而變 100% 抄襲。",
        },
        {
          title: "按 <20% 真實規則估算",
          body: "對照 Turnitin <20% (*) 安全門檻同真實人類論文報告調整，減少誤報同漏報。",
        },
        {
          title: "睇清整體同每句風險",
          body: "同時列出三區間機率同逐句高亮，邊句安全、邊句邊界、邊句高危一眼睇晒。",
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
      statusQueued: "排緊隊，準備緊幫你 Check…",
      statusRunning: "分析中",
      statusDone: "完成",
      statusError: "未能完成",
      elapsed: "已用",
    },
    result: {
      title: "Turnitin 風險審計報告",
      verdictLow: "低風險（偏向 <20%）",
      verdictLowText:
        "估算落入 Turnitin <20% 安全區嘅機率 ≥ 50%，寫法自然，唔使特登改寫。",
      verdictHigh: "高風險（偏向 100%）",
      verdictHighText:
        "偵測到明顯嘅機械生成特徵，交稿前建議優先改寫高風險段落。",
      verdictMid: "中度風險（20–99% 警戒區）",
      verdictMidText:
        "有幾段帶有比較明顯嘅 AI 句式，建議先處理高亮嘅句子，拉開安全距離。",
      zero: "Turnitin 0%",
      zeroSub: "極低痕跡",
      zeroDesc: "估算 Turnitin 報告 = 0% 的機率",
      low: "Turnitin <20%",
      lowSub: "核心安全指標",
      lowDesc: "估算 Turnitin 報告 < 20% 的機率",
      high: "Turnitin 100%",
      highSub: "高危滿分區",
      highDesc: "估算 Turnitin 報告 = 100% 的機率",
      midLow: "1–19% 區間",
      midLowNote: "輕微訊號",
      midHigh: "20–99% 區間",
      midHighNote: "警戒區機率",
      v2: "句級風險指數",
      length: "分析字數",
      sentences: "句",
      time: "審計耗時",
      seconds: "秒",
      readMore: "Turnitin 校準方法與使用邊界",
      readMoreBody:
        "本報告由獨立多模型集成產生，針對英文學術論文在 Turnitin 的「<20% 低風險門檻」進行統計校準：P(Turnitin <20%) 為核心安全指標（涵蓋 0% 與 1–19% 區間），P(Turnitin 100%) 用於標記明顯機械生成特徵。本工具為獨立第三方交稿前風險審計，與 Turnitin LLC 無官方關聯，輸出為統計校準估算而非院校官方報告。",
      cta: "Turnitin 風險偏高？直接用自動降 AI 改寫",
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
      title: "Zero-repository Turnitin AI risk pre-screen.",
      description:
        "Like a soft credit check before applying: never touches Turnitin accounts or repositories, estimating Turnitin <20%, 0%, and 100% probabilities in 10–30s. 1 credit/check with free welcome credits.",
      cta: "Check Turnitin Risk",
      note: "PDF / DOCX / TXT · 10–30s · Zero repository risk",
    },
    page: {
      eyebrow: "Pre-Submission Radar · Not an Official Turnitin Clone",
      title: "Turnitin-Calibrated AI Risk Pre-screen (Zero-Repo)",
      description:
        "We are not Turnitin — we are an independent pre-submission radar calibrated to real Turnitin AI reports and its * (<20%) rule. Zero repository risk, 15s sentence highlights, and honest advice not to rewrite when safe.",
      privacy:
        "Processed strictly on our independent server and deleted immediately after scoring — never submitted to Turnitin or any database.",
      privacyShort: "Zero repo · Auto-deleted",
      serviceNote:
        "Turnitin risk too high? Hand it straight to our automated rewriter — revises only high-risk paragraphs while locking numbers, APA citations, and Word layout.",
      serviceCta: "Open AI Rewriter",
      pillars: [
        {
          title: "Zero-Repository Soft Check",
          body: "No shared Turnitin accounts and no database storage — zero risk of self-plagiarism flags.",
        },
        {
          title: "Turnitin Benchmark Calibration",
          body: "Statistically calibrated around Turnitin's <20% threshold and real human essays, with a dual high-risk veto guard.",
        },
        {
          title: "Multi-Signal Risk Audit",
          body: "Reports Turnitin risk-band probabilities alongside sentence-level intensity so safe, borderline, and high-risk states are clear.",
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
      title: "Turnitin Risk Audit Report",
      verdictLow: "Turnitin Low-Risk Band (Leaning <20%)",
      verdictLowText:
        "Calibrated probability of landing under Turnitin's 20% threshold is ≥ 50%. Writing signals align closely with natural academic prose.",
      verdictHigh: "Turnitin High-Risk Alert (Leaning 100%)",
      verdictHighText:
        "Strong machine-generated patterns detected with elevated Turnitin risk. We recommend rewriting the highest-risk paragraphs before submission.",
      verdictMid: "Turnitin Moderate Risk (20–99% Watch Band)",
      verdictMidText:
        "Several paragraphs carry noticeable AI signals. Targeted revision is recommended to widen your Turnitin <20% safety margin.",
      zero: "Turnitin 0%",
      zeroSub: "minimal trace",
      zeroDesc: "Estimated P(Turnitin report = 0%)",
      low: "Turnitin <20%",
      lowSub: "primary metric",
      lowDesc: "Estimated P(Turnitin report < 20%)",
      high: "Turnitin 100%",
      highSub: "alert signal",
      highDesc: "Estimated P(Turnitin report = 100%)",
      midLow: "1–19% Band",
      midLowNote: "mild signal",
      midHigh: "20–99% Band",
      midHighNote: "watch band",
      v2: "Sentence Risk Index",
      length: "Words Analysed",
      sentences: "sentences",
      time: "Audit Time",
      seconds: "s",
      readMore: "Turnitin calibration methodology & boundaries",
      readMoreBody:
        "This report is produced by an independent multi-model ensemble calibrated around Turnitin's <20% low-risk threshold for English academic writing. P(Turnitin <20%) is the primary safety metric (covering 0% and 1–19%), while P(Turnitin 100%) flags strong machine-generation patterns. Naturalizer is an independent pre-submission audit tool, not affiliated with Turnitin LLC, and does not replace an official institutional report.",
      cta: "Turnitin risk too high? Rewrite high-risk paragraphs automatically",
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
