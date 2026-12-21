import type { Locale } from "@/lib/i18n";

/**
 * Copy for the automated rewriter page. Everything here describes what the
 * software does. There is no human reviewer in this flow, and the text says
 * so plainly rather than implying one.
 */
export const rewriterCopy = {
  zh: {
    nav: "AI 改寫",
    page: {
      eyebrow: "全自動降 AI 改寫",
      badge: "劃一 5 點 · 未達標免費深度重試",
      title: "上載論文，自動調整高風險段落。",
      description:
        "僅改寫高風險段落，自動鎖定數字、APA 引用與 Word 排版。若完成後仍未達 <20% 目標，可於同稿免費深度重試一次。",
    },
    form: {
      title: "上載稿件",
      dropTitle: "拖放 Word 檔案至此",
      dropSub: "或點擊選擇檔案 · DOCX / TXT · 上限 {words} 字",
      fileHint: "請上載論文本體。參考文獻（References）、標題及表格將原樣保留，不作改動。",
      remove: "移除",
      submit: "開始自動改寫",
      submitting: "上載中…",
      consent:
        "我確認稿件由本人撰寫，並理解結果由軟件自動產生，不保證任何官方檢測分數。",
      consentLinks: "提交即表示同意",
      terms: "服務條款",
      and: "及",
      privacy: "私隱政策",
      testNote: "劃一 5 點 · 未達標同稿免費重試一次",
    },
    flow: {
      title: "自動處理步驟",
      steps: [
        {
          title: "評估原稿風險",
          description: "估算整篇稿件的 Turnitin 風險區間，標示特徵最明顯的段落。",
        },
        {
          title: "僅改寫高風險段落",
          description:
            "為每段生成多個候選版本，選取事實完全一致且風險最低的一項。",
        },
        {
          title: "校正文法與用字",
          description: "修正標點、串字及非正式用語，並確認風險未有回升。",
        },
        {
          title: "核對與獨立複查",
          description: "逐項比對數字、引用與排版，再由另一組模型重新評估。",
        },
      ],
      guardsTitle: "系統嚴格執行的核對原則",
      guards: [
        "數字、百分比及 APA 引用逐項核對，如有任何差異即自動退回原文",
        "標題、表格、參考文獻及 Word 排版原樣保留",
        "已處於安全區間的稿件不作無謂改動",
        "僅輸出統計數據與對比報告，不保存論文原文內容",
      ],
    },
    progress: {
      title: "處理中",
      queued: "排隊中",
      queuedBehind: "前面還有 {n} 份",
      starting: "正在啟動…",
      elapsed: "已用",
      seconds: "秒",
      round: "第 {step} / {total} 輪",
      eta: "通常需要 1–3 分鐘，請保持此頁開啟。",
      stages: {
        analyzing: "讀取文件結構",
        scoring: "檢測原稿，找出高風險段落",
        rewriting: "改寫高風險段落",
        polishing: "校正文法與用字",
        verifying: "核對事實與引用，重新檢測",
      },
    },
    result: {
      title: "改寫結果",
      outcome: {
        already_safe: {
          title: "原稿已在安全線內",
          body: "系統判斷不需要改寫，文件沒有被改動。",
        },
        safe: {
          title: "已達本地安全線",
          body: "風險已降到本地安全邊際以下。這是本地模型的估算，不是 Turnitin 官方分數。",
        },
        target: {
          title: "已低於 20% 目標，邊際較小",
          body: "估算已低於 20%，但距離安全邊際不遠。想更穩妥，可以把下載的稿件再處理一次。",
        },
        partial: {
          title: "風險已降低，但未達目標",
          body: "仍有段落偏高。可以把下載的稿件再處理一次，或自行重寫仍然偏高的段落。",
        },
      },
      metrics: {
        lt20: "落入 <20% 的機率",
        lt20Hint: "越高越好",
        tail: "最高風險段落",
        tailHint: "越低越好",
        independent: "獨立複查",
        independentHint: "未參與改寫的模型 · 越低越好",
        before: "改寫前",
        after: "改寫後",
      },
      checks: {
        title: "品質核對",
        facts: "數字與百分比",
        factsOk: "全部原樣保留",
        factsBad: "有 {n} 處被改動，請人工核對",
        citations: "APA 引用",
        citationsOk: "全部保留",
        citationsBad: "引用有差異，請人工核對",
        format: "Word 排版",
        formatOk: "原樣保留",
        formatBad: "排版有差異，請人工核對",
        length: "字數變化",
        lengthValue: "{before} → {after} 字",
        changed: "改寫段落",
        changedValue: "{changed} / {total} 段",
      },
      download: "下載改寫後的 Word",
      again: "處理另一份",
      recheck: "用 AI 檢測再看一次",
      elapsed: "耗時",
      disclaimer:
        "結果由軟件自動產生，是本地模型的統計估算，不是 Turnitin 官方分數，也不保證任何檢測結果。提交前請自行閱讀並核對全文。",
    },
    errors: {
      detector_not_configured:
        "改寫服務尚未連接。請在 Vercel 設定 DETECTOR_API_URL，或在本機啟動服務。",
      detector_unreachable: "暫時未能連接改寫服務，請稍後再試。",
      generator_offline: "改寫引擎目前沒有開啟，請稍後再試。",
      rewriter_disabled: "改寫功能目前未開放。",
      queue_full: "目前排隊的人太多，請幾分鐘後再試。",
      file_too_large: "檔案太大，請上傳 2 MB 以下的 DOCX / TXT。",
      unsupported_file: "只支援 DOCX 與 TXT。",
      unreadable_file: "讀不到這個檔案，請確認它沒有損壞或加密。",
      too_short: "稿件太短（{words} 字），請至少 {min} 字。",
      too_long: "稿件有 {words} 字，測試期間上限為 {max} 字。請分段上傳。",
      job_not_found: "找不到這個工作，請重新提交。",
      auth_required: "請先到「點數儲值」頁面登入帳戶（註冊即送免費點數）。",
      insufficient_credits: "點數不足，請先到「點數儲值」頁面充值或使用兌換碼。",
      rewrite_failed: "處理時出錯，請稍後再試。",
      generic: "未能完成處理，請稍後再試。",
    },
  },
  en: {
    nav: "AI rewrite",
    page: {
      eyebrow: "Automated AI Rewriter",
      badge: "Flat 5 credits · Free Deep Re-Tune",
      title: "Upload your draft. Lower AI risk automatically.",
      description:
        "Rewrites only high-risk paragraphs while locking numbers, citations, and Word layout — includes 1 free deep re-tune on the same draft if <20% is not reached.",
    },
    form: {
      title: "Upload your draft",
      dropTitle: "Drop a Word file here",
      dropSub: "or click to choose · DOCX / TXT · up to {words} words",
      fileHint:
        "Upload the paper body. References, headings, and tables are kept exactly as they are.",
      remove: "Remove",
      submit: "Start automatic rewrite",
      submitting: "Uploading…",
      consent:
        "I confirm this draft is my own work and understand the result is produced by software and guarantees no detector outcome.",
      consentLinks: "By submitting you agree to the",
      terms: "Terms",
      and: "and",
      privacy: "Privacy Policy",
      testNote: "Flat 5 credits · 1 free re-tune if <20% not met",
    },
    flow: {
      title: "How it runs",
      steps: [
        {
          title: "Score the original",
          description:
            "Estimates the document's Turnitin risk and marks the most AI-like paragraphs.",
        },
        {
          title: "Rewrite only the risky paragraphs",
          description:
            "Generates several candidates per paragraph and keeps the lowest-risk one whose facts are identical.",
        },
        {
          title: "Fix grammar and wording",
          description:
            "Corrects punctuation, spelling, and informal wording, then confirms the risk did not rise.",
        },
        {
          title: "Verify and re-check",
          description:
            "Checks numbers, citations, and layout, then re-scores with independent models.",
        },
      ],
      guardsTitle: "Always enforced",
      guards: [
        "Numbers, percentages, and APA citations are checked one by one; any change is rolled back",
        "Headings, tables, references, and Word layout are kept as they are",
        "A draft that is already safe is left untouched",
        "Only numbers and a comparison report are returned; your paper text is not stored",
      ],
    },
    progress: {
      title: "Processing",
      queued: "Waiting in line",
      queuedBehind: "{n} ahead of you",
      starting: "Starting…",
      elapsed: "Elapsed",
      seconds: "s",
      round: "Round {step} of {total}",
      eta: "Usually 1–3 minutes. Please keep this page open.",
      stages: {
        analyzing: "Reading the document structure",
        scoring: "Scoring the original and finding risky paragraphs",
        rewriting: "Rewriting high-risk paragraphs",
        polishing: "Fixing grammar and wording",
        verifying: "Checking facts and citations, then re-scoring",
      },
    },
    result: {
      title: "Rewrite result",
      outcome: {
        already_safe: {
          title: "Already inside the safe margin",
          body: "The system decided no rewrite was needed, so the file was not changed.",
        },
        safe: {
          title: "Reached the local safe margin",
          body: "Estimated risk is below the local safety margin. This is a local model estimate, not an official Turnitin score.",
        },
        target: {
          title: "Below 20%, with a small margin",
          body: "The estimate is under 20% but close to the line. For a safer margin, run the downloaded file through once more.",
        },
        partial: {
          title: "Risk reduced, target not reached",
          body: "Some paragraphs are still high. Run the downloaded file through again, or rewrite the remaining high paragraphs yourself.",
        },
      },
      metrics: {
        lt20: "Probability of landing under 20%",
        lt20Hint: "Higher is better",
        tail: "Riskiest paragraphs",
        tailHint: "Lower is better",
        independent: "Independent re-check",
        independentHint: "Models not used for rewriting · lower is better",
        before: "Before",
        after: "After",
      },
      checks: {
        title: "Quality checks",
        facts: "Numbers and percentages",
        factsOk: "All kept exactly",
        factsBad: "{n} changed. Please review",
        citations: "APA citations",
        citationsOk: "All kept",
        citationsBad: "Citations differ. Please review",
        format: "Word layout",
        formatOk: "Kept exactly",
        formatBad: "Layout differs. Please review",
        length: "Length",
        lengthValue: "{before} → {after} words",
        changed: "Paragraphs rewritten",
        changedValue: "{changed} of {total}",
      },
      download: "Download the rewritten Word file",
      again: "Process another file",
      recheck: "Check it with the AI detector",
      elapsed: "Took",
      disclaimer:
        "The result is produced automatically and is a statistical estimate from local models. It is not an official Turnitin score and does not guarantee any outcome. Read and verify the full text before you submit it.",
    },
    errors: {
      detector_not_configured:
        "The rewriter is not connected yet. Set DETECTOR_API_URL in Vercel, or start the service locally.",
      detector_unreachable:
        "The rewriting service is unreachable right now. Please try again shortly.",
      generator_offline:
        "The rewriting engine is not running right now. Please try again later.",
      rewriter_disabled: "The rewriter is not open at the moment.",
      queue_full: "The queue is full. Please try again in a few minutes.",
      file_too_large: "The file is too large. Upload a DOCX / TXT under 2 MB.",
      unsupported_file: "Only DOCX and TXT are supported.",
      unreadable_file:
        "This file could not be read. Check that it is not damaged or encrypted.",
      too_short: "The draft is too short ({words} words). Use at least {min}.",
      too_long:
        "The draft has {words} words. The test limit is {max}. Please upload it in parts.",
      job_not_found: "This job could not be found. Please submit it again.",
      auth_required: "Please sign in on the Credits page first (free welcome credits included).",
      insufficient_credits: "Not enough credits. Please top up or redeem a code on the Credits page.",
      rewrite_failed: "Something went wrong while processing. Please try again.",
      generic: "Processing could not be completed. Please try again.",
    },
  },
} as const;

export function rewriterText(locale: Locale) {
  return rewriterCopy[locale];
}

/** Replaces `{name}` placeholders in a template string. */
export function fill(
  template: string,
  values: Record<string, string | number | null | undefined>
) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    values[key] == null ? "" : String(values[key])
  );
}
