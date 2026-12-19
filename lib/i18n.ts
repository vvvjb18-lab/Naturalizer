const zh = {
  common: {
    switchToEnglish: "Switch to English",
    switchToChinese: "切換至中文",
    switchToDark: "切換至深色模式",
    switchToLight: "切換至淺色模式",
    carousell: "Carousell",
    viewCarousell: "查看 Carousell",
    viewListing: "查看商品頁",
    whatsapp: "WhatsApp",
    whatsappCta: "在 WhatsApp 聯絡 Naturalizer（大稿或查詢）",
    whatsappShort: "WhatsApp 查詢",
    from: "起",
    payment: "臨時測試期間免費 · 正式上線支援 Alipay HK",
    included: "已包括",
    optional: "可選",
    required: "必填",
  },
  nav: {
    services: "核心功能",
    process: "運作流程",
    about: "安全護欄",
    pricing: "定價",
    faq: "FAQ",
    cta: "免費試用改寫",
    ctaShort: "自動改寫",
    skip: "跳至主要內容 / Skip to content",
  },
  hero: {
    badge: "全自動軟件處理 · 英文學術降 AI ＋ Turnitin 機率預檢",
    titleA: "自動定位高風險段落，",
    titleB: "守住學術品質與原意。",
    description:
      "兩項獨立自動化工具：先以本地 Turnitin 機率預檢找出風險，再由自動改寫器只改高風險段落，鎖定數字、APA 引用與 Word 排版，改後獨立複查。現為尚未正式上線的臨時測試版，免費體驗。",
    primary: "開始自動降 AI 改寫",
    secondary: "Turnitin 機率預檢",
    note: "測試期間免費（上限 1,200 字）· 正式定價改寫 HK$25 起 · 單獨檢測 HK$3/次",
    previewLabel: "自動改寫對比示例",
    previewMeta: "英文學術段落 · 只改高風險段 · 數字與引用鎖定",
    beforeLabel: "改寫前（高 AI 痕跡）",
    afterLabel: "改寫後（自動輸出）",
    before:
      "The present study was conducted for the purpose of analysing the relevant data in order to further investigate the various factors that influence user behaviour (Chen & Lee, 2023).",
    after:
      "This study analyses the dataset to identify which factors shape user behaviour (Chen & Lee, 2023).",
    checks: [
      "3–8 分鐘全自動完成",
      "鎖定數字與 APA 引用",
      "保留原 Word 排版",
      "獨立模型前後複查",
    ],
  },
  features: {
    eyebrow: "兩大核心服務",
    title: "不是亂換同義詞，而是精準降風險＋嚴格護欄。",
    description:
      "整個流程由自架模型全自動完成：先評分定位，再局部改寫並逐項核對事實，避免破壞論點與格式。",
    items: [
      {
        title: "只改高風險段落",
        description:
          "先由本地模型掃描全稿，僅針對最像 AI 的高風險段落生成多組候選，挑出風險最低且原意不變的版本；已在安全線內的段落不動。",
      },
      {
        title: "數字、引用與排版鎖定",
        description:
          "系統自動抽取並比對所有數字、百分比與 APA 引用，任何改動都會觸發退回機制；標題、表格與參考文獻原樣保留。",
      },
      {
        title: "雙盲獨立模型複查",
        description:
          "改寫挑選與最終驗收採用不同模型群組，避免過度擬合單一檢測器，同時自動執行文法與學術用語校正並防反彈回退。",
      },
      {
        title: "Turnitin <20% 機率預檢",
        description:
          "獨立可用的 6 模型格式無關集成檢測器，10–30 秒估算 0%、<20%、100% 三個機率區間；不存入 Turnitin 資料庫，亦不寫入本站資料庫。",
      },
    ],
  },
  process: {
    eyebrow: "運作流程",
    title: "上傳、等待 3–8 分鐘、直接下載。",
    description:
      "免註冊、免來回私訊等報價。自動改寫與 AI 預檢均可獨立使用。",
    steps: [
      {
        title: "上傳 Word 或 TXT 稿件",
        description:
          "可先到 AI 檢測頁免費預檢風險，或直接到自動改寫頁上傳論文（測試期間單次上限 1,200 字）。",
      },
      {
        title: "系統自動改寫與核對",
        description:
          "自架引擎自動分段評分、針對高風險段生成候選、執行文法校正，並逐項檢查數字、APA 引用與排版。",
      },
      {
        title: "下載成品與前後對比",
        description:
          "畫面直接顯示改寫前後的本地估算對比與核對清單，一鍵下載保留原排版的 Word 檔。",
      },
    ],
    note: "目前為臨時測試階段，免費體驗且不收取任何費用；正式上線後將支援 Alipay HK 自動計費。",
  },
  pricing: {
    eyebrow: "定價方案",
    title: "自動化算力定價，比傳統方案更輕量。",
    description:
      "目前臨時測試期間全面免費；以下為正式上線後的計劃定價（港幣），按字數累進計算，字數愈長每字愈平。",
    estimateLabel: "互動字數計價器",
    carousellLink: "查看商品頁",
    turnitinNote:
      "所有數值均為本地統計模型的估算參考，並非 Turnitin 官方分數；檔案不送入 Turnitin 資料庫。",
    rangeHeader: "字數區間",
    rateHeader: "正式計劃費率",
    tiers: [
      { range: "≤600 字", rate: "HK$25", note: "起步價（含前後獨立複查）" },
      { range: "601–1,500 字", rate: "超出部分 $0.03/字", note: "測試期上限 1,200 字" },
      { range: "1,501–3,000 字", rate: "超出部分 $0.025/字", note: "正式上線開放" },
      { range: "3,001 字以上", rate: "超出部分 $0.02/字", note: "正式上線開放" },
    ],
    examplesLabel: "正式定價參考例子",
    examples: [
      { words: "600 字", amount: "HK$25" },
      { words: "1,200 字", amount: "HK$43" },
      { words: "2,000 字", amount: "HK$64.5" },
    ],
    cta: "免費試用自動改寫",
    note: "臨時測試期間完全免費，暫不收款。分層費率按超出 600 字的部分累進計算，正式上線前如有調整將於本頁提前公布。",
    gearTitle: "獨立服務二：Turnitin <20% 機率預檢",
    gearDescription:
      "不想改寫、只想先看稿件風險？可單獨使用本地 6 模型機率預檢，10–30 秒取得三區間機率。",
    gearColumns: {
      tier: "服務項目",
      time: "預計耗時",
      fee: "正式計劃定價",
      note: "臨時測試期",
    },
    gearRows: [
      {
        tier: "自動降 AI 學術改寫（/rewriter）",
        time: "約 3–8 分鐘",
        fee: "HK$25 起（≤600 字）",
        note: "免費測試（上限 1,200 字）",
      },
      {
        tier: "Turnitin 機率預檢（/detector）",
        time: "約 10–30 秒",
        fee: "HK$3 / 次",
        note: "免費測試（上限 4 MB）",
      },
    ],
    gearNote:
      "如有超過 1,200 字的長文測試需求或技術查詢，歡迎透過 WhatsApp 聯絡我們。",
  },
  trust: {
    eyebrow: "誠實邊界與安全護欄",
    title: "把軟件做得到與做不到的事，一次說清楚。",
    description:
      "Naturalizer 是全自動學術改寫與本地風險預檢工具。我們用嚴格程式護欄守住事實與格式，同時絕不作出誤導性的「包過」承諾。",
    items: [
      {
        title: "程式級事實與引用鎖定",
        description:
          "每次改寫均自動核對數字、百分比與 APA 引用，任何不一致都會自動退回，不會胡亂捏造數據。",
      },
      {
        title: "透明前後對比",
        description:
          "輸出改寫前後的本地風險估算、最高風險段落分佈及獨立盲測分數，改得有沒有效果一目了然。",
      },
      {
        title: "不入庫、不存資料庫",
        description:
          "檔案只在自架伺服器即時運算，絕不送入 Turnitin 資料庫；AI 檢測完成即刪暫存檔，改寫成品定期自動清除。",
      },
      {
        title: "絕不承諾「包過 Turnitin」",
        description:
          "所有機率均為本地模型統計估算，不是 Turnitin 官方分數；不提供代寫，亦不保證任何成績或檢測器結果。",
      },
    ],
    note: "完整使用規範、責任邊界及資料處理方式，請參閱",
    terms: "服務條款",
    privacy: "私隱政策",
    and: "及",
  },
  whyDirect: {
    eyebrow: "為何使用自動化工具",
    title: "省去等待與溝通成本，幾分鐘見結果。",
    description:
      "全自動改寫與本地機率預檢在同一平台運作，免去繁瑣溝通。",
    items: [
      {
        title: "幾分鐘自動完成",
        description:
          "檢測約 10–30 秒、改寫約 3–8 分鐘，無需等待排期或逐句議價。",
      },
      {
        title: "按算力透明計費",
        description:
          "正式定價首 600 字 HK$25、單次檢測 HK$3；臨時測試期間免費。",
      },
      {
        title: "隨時複查與下載",
        description:
          "改寫完即可下載原排版 Word 檔，並可隨時用檢測器再測一次。",
      },
    ],
    comparisonTitle: "兩個自動化工具，可獨立或配合使用。",
    comparisonBadge: "雙服務協作",
    directLabel: "自動降 AI 改寫",
    directDescription: "DOCX / TXT · 3–8 分鐘 · 正式 HK$25 起",
    carousellLabel: "Turnitin 機率預檢",
    carousellDescription: "PDF / DOCX / TXT · 10–30 秒 · 正式 HK$3/次",
  },
  track: {
    eyebrow: "訂單狀態",
    title: "查看你的訂單進度。",
    description:
      "輸入追蹤編號即可查看狀態，不需要登入。",
    label: "追蹤編號",
    placeholder: "TRK-XXXXX-XXXXX",
    submit: "查看狀態",
    checking: "查詢中…",
    autoRefresh: "每 10 秒自動更新",
    lastUpdated: "最後更新",
    orderId: "訂單編號",
    words: "字數",
    turnaround: "時效",
    notFoundTitle: "找不到此訂單",
    notFoundBody:
      "請確認追蹤編號是否正確，或透過 WhatsApp 聯絡我們。",
    errorTitle: "暫時未能查詢",
    errorBody: "請檢查網絡後再試。",
    retry: "再試一次",
    cancelled: "此訂單已取消。",
    stages: ["已收到", "已報價", "已確認", "處理中", "已完成"],
    help:
      "追蹤頁只顯示狀態，不會顯示你的姓名、聯絡方式或備註。",
  },
  order: {
    eyebrow: "自動化工具入口",
    title: "先試用，滿意再說。",
    description:
      "臨時測試期間無需填表下單，直接上傳檔案即可免費體驗自動改寫或 AI 預檢。",
    bullets: [
      "免註冊、免留聯絡方式",
      "臨時測試期間免費體驗",
      "支援 DOCX / TXT（改寫）與 PDF / DOCX / TXT（檢測）",
      "正式上線後支援 Alipay HK",
    ],
    carousellTitle: "有大稿或特別查詢？",
    carousellDescription:
      "如稿件超過測試上限 1,200 字，或有技術問題，可直接聯絡我們。",
    carousellCta: "前往 Carousell",
    formTitle: "快速估算",
    formDescription: "輸入字數即可查看正式上線後的自動化定價估算。",
    fields: {
      name: "稱呼",
      namePlaceholder: "你的名字或暱稱",
      referral: "如何得知我們？",
      referralPlaceholder: "請選擇（可選）",
      referralOptions: [
        "Instagram",
        "Threads",
        "Carousell",
        "朋友介紹",
        "搜尋引擎",
        "其他",
      ],
      referralHint: "只用來了解推廣渠道，不會公開。",
      language: "稿件語言",
      languageOptions: ["English", "中英雙語", "中文"],
      documentType: "文件類型",
      docKindOptions: ["學術文件", "非學術文件"],
      docKindHints: [
        "Essay、論文章節、Abstract、報告等英文學術稿件",
        "一般英文文章、個人陳述等稿件",
      ],
      gear: "處理模式",
      gearOptions: ["標準自動", "標準自動", "標準自動"],
      gearFeeIncluded: "不另收費",
      gearDescriptions: [
        "全自動定位高風險段落並改寫。",
        "全自動定位高風險段落並改寫。",
        "全自動定位高風險段落並改寫。",
      ],
      gearNonAcademicNote: "目前自動改寫器專注英文學術稿件。",
      gearMinutesSuffix: "分鐘完成",
      words: "字數",
      wordsPlaceholder: "例如 600",
      wordsHint: "以 Word 字數統計為準。",
      deadline: "日期",
      notes: "補充說明",
      notesPlaceholder: "可選補充說明……",
      consent:
        "我確認稿件由本人撰寫，並理解結果由軟件自動產生，不保證任何 AI 檢測結果。",
      legalPrefix: "提交即表示你同意",
      termsLink: "服務條款",
      privacyLink: "私隱政策",
      and: "及",
    },
    quote: {
      title: "正式定價估算",
      words: "字數",
      wordSuffix: "字",
      baseAmount: "字數費用",
      gearFee: "附加費",
      total: "估算總額",
      empty: "輸入字數後顯示估算",
      includedNote: "已包括首 600 字",
      id: "估算編號",
      saving: "計算中…",
      saveError: "未能建立編號。",
      saveNote: "僅作本地估算。",
      copy: "複製估算",
      copied: "已複製",
      localNote: "測試期間免費，未建立訂單。",
      note: "價格按超出 600 字的部分累進計算；目前臨時測試期間免費體驗。",
    },
    submit: "前往自動改寫",
    submitting: "處理中…",
    errors: {
      name: "請填寫稱呼。",
      words: "請輸入有效字數。",
      consent: "請先確認服務條款。",
      network: "未能完成請求，請稍後再試。",
    },
    success: {
      handoffTitle: "已複製",
      receivedTitle: "已複製",
      handoffText: "已複製摘要。",
      receivedText: "已複製摘要。",
      orderId: "編號",
      trackingCode: "追蹤編號",
      track: "查看狀態",
      quote: "估算總額",
      words: "字數",
      docKind: "文件類型",
      gear: "模式",
      gearFee: "附加費",
      copy: "複製",
      copied: "已複製",
      carousell: "前往 Carousell",
      whatsapp: "開啟 WhatsApp",
      reset: "重新填寫",
      next: "下一步",
      nextText: "直接前往自動改寫或 AI 檢測頁開始測試。",
    },
  },
  faq: {
    eyebrow: "FAQ",
    title: "使用前，你可能想知道。",
    description: "自動改寫原理、定價、準確度邊界與私隱安全。",
    contactPrompt: "還有其他問題？",
    contactLink: "在 WhatsApp 聯絡我們",
    items: [
      {
        question: "這個服務是全自動還是人工處理？",
        answer:
          "全自動軟件處理。無論是 AI 檢測還是降 AI 改寫，均由我們自架的模型管線自動執行，不經由人工代寫或人工逐句編輯，因此處理速度更快、定價亦大幅降低。",
      },
      {
        question: "現在測試要收費嗎？正式上線後怎樣計費？",
        answer:
          "目前為臨時測試階段，兩項服務均完全免費且暫不收款（自動改寫測試上限 1,200 字）。正式上線後的計劃定價為：自動改寫首 600 字 HK$25，601–1,500 字每字 HK$0.03，1,501–3,000 字每字 HK$0.025，3,001 字以上每字 HK$0.02（累進計算）；獨立 Turnitin 機率預檢為每次 HK$3。",
      },
      {
        question: "改寫會不會亂改我的數據、APA 引用或 Word 格式？",
        answer:
          "不會。改寫前系統會先鎖定數字、百分比與 APA 引用；改寫後再逐項比對，若有任何事實或引用偏差會自動退回原文。標題、表格、參考文獻與原 Word 排版亦會保留。",
      },
      {
        question: "目前支援甚麼語言與檔案格式？",
        answer:
          "自動改寫器目前專為英文學術論文優化，支援 DOCX 與 TXT 檔案；AI 機率預檢支援 PDF、DOCX、TXT 或直接貼上文字。",
      },
      {
        question: "能保證過 Turnitin（例如保證低於 20% 或 0%）嗎？",
        answer:
          "不能保證。任何工具都無法保證第三方檢測器的最終分數。我們的改寫器會以本地多模型評分＋獨立盲測模型驗證，盡量將風險壓低至本地安全線以下，但結果僅為統計估算，提交前仍請自行閱讀與核對全文。",
      },
      {
        question: "上傳論文會不會被存入 Turnitin 資料庫或被公開？",
        answer:
          "絕不會。所有分析與改寫均在我們的自架伺服器完成，絕不提交至 Turnitin 資料庫，亦不會將論文內容寫入網站資料庫。AI 檢測暫存檔完成即刪，改寫成品於暫存期後自動清除。",
      },
      {
        question: "處理一份論文需要多久？",
        answer:
          "獨立 AI 機率預檢一般只需 10–30 秒；自動降 AI 改寫一般需要 3–8 分鐘（視字數、高風險段落數量及排隊情況而定）。",
      },
      {
        question: "你們會代寫論文嗎？",
        answer:
          "不會。這不是代寫服務，你必須上傳由自己撰寫的論文草稿，並對最終提交的內容、論點與學術誠信負責。",
      },
    ],
  },
  cta: {
    eyebrow: "臨時測試開放中",
    title: "立即免費試用自動改寫與 AI 預檢。",
    description:
      "免註冊、免付款。先測風險，或直接上傳 Word 體驗全自動降 AI 改寫。",
    primary: "開始自動降 AI 改寫",
    secondary: "體驗 Turnitin 機率預檢",
    note: "測試期間免費（改寫上限 1,200 字）· 正式定價 HK$25 起 · 檢測 HK$3/次",
  },
  footer: {
    tagline:
      "全自動英文學術降 AI 改寫與 Turnitin <20% 機率預檢（臨時測試版）。",
    services: "核心功能",
    about: "安全護欄",
    pricing: "定價",
    order: "自動改寫",
    track: "訂單狀態",
    faq: "FAQ",
    contact: "聯絡",
    terms: "服務條款",
    privacy: "私隱政策",
    carousell: "Carousell 商品頁",
    seller: "Carousell 賣家",
    payment: "收費狀態",
    paymentValue: "測試期免費（正式上線支援 Alipay HK）",
    disclaimer:
      "Naturalizer 為獨立自動化軟件服務，與 Turnitin LLC 無官方關聯。本服務不提供代寫，所有風險機率均為本地統計模型估算，不保證任何成績、學術結果或第三方 AI 檢測器分數。Turnitin 為 Turnitin LLC 的註冊商標。",
    serviceRulesTitle: "臨時測試與使用須知",
    serviceRules: [
      {
        title: "全自動軟件處理",
        body:
          "自動改寫與機率預檢均由自架模型管線執行，無人工代寫或人工編輯介入。",
      },
      {
        title: "測試期免費與上限",
        body:
          "臨時測試期間免費體驗，自動改寫單次上限 1,200 字，AI 預檢上限 4 MB。",
      },
      {
        title: "不入庫與暫存清除",
        body:
          "檔案不送入 Turnitin 資料庫，亦不存入本站資料庫；運算後暫存檔會自動清除。",
      },
      {
        title: "不承諾官方分數",
        body:
          "前後數值僅為本地統計估算，不是 Turnitin 官方分數；提交前請自行核對全文。",
      },
    ],
    copyright: "Naturalizer. All rights reserved.",
  },
};

export type Dictionary = typeof zh;

const en: Dictionary = {
  common: {
    switchToEnglish: "Switch to English",
    switchToChinese: "Switch to Chinese",
    switchToDark: "Switch to dark mode",
    switchToLight: "Switch to light mode",
    carousell: "Carousell",
    viewCarousell: "View on Carousell",
    viewListing: "View listing",
    whatsapp: "WhatsApp",
    whatsappCta: "Contact Naturalizer on WhatsApp (long drafts or enquiries)",
    whatsappShort: "WhatsApp support",
    from: "from",
    payment: "Free during testing · Alipay HK at launch",
    included: "Included",
    optional: "Optional",
    required: "Required",
  },
  nav: {
    services: "Features",
    process: "How it works",
    about: "Safeguards",
    pricing: "Pricing",
    faq: "FAQ",
    cta: "Try AI rewrite",
    ctaShort: "Rewrite",
    skip: "Skip to content / 跳至主要內容",
  },
  hero: {
    badge: "Fully Automated Software · Academic AI Rewriter + Turnitin Probability Check",
    titleA: "Target risky paragraphs automatically.",
    titleB: "Keep your academic quality intact.",
    description:
      "Two standalone automated tools: pre-screen Turnitin <20% probability locally, then let our automated rewriter revise only high-risk paragraphs while locking numbers, APA citations, and Word layout. Free during temporary pre-launch testing.",
    primary: "Start automatic rewrite",
    secondary: "Turnitin AI pre-screen",
    note: "Free during testing (up to 1,200 words) · Planned launch: rewrite from HK$25 · standalone check HK$3",
    previewLabel: "Automated rewrite sample",
    previewMeta: "English academic paragraph · Risk-only targeting · Citations locked",
    beforeLabel: "Before (high AI signal)",
    afterLabel: "After (automated output)",
    before:
      "The present study was conducted for the purpose of analysing the relevant data in order to further investigate the various factors that influence user behaviour (Chen & Lee, 2023).",
    after:
      "This study analyses the dataset to identify which factors shape user behaviour (Chen & Lee, 2023).",
    checks: [
      "Automated in 3–8 minutes",
      "Numbers & APA citations locked",
      "Original Word layout kept",
      "Independent before/after check",
    ],
  },
  features: {
    eyebrow: "Two core services",
    title: "Precision risk reduction with strict safeguards — not blind synonym swapping.",
    description:
      "Everything runs automatically on our self-hosted pipeline: score first, rewrite only what is risky, and verify facts and formatting programmatically.",
    items: [
      {
        title: "Rewrite only risky paragraphs",
        description:
          "Local models score the full draft and generate multiple candidates only for the highest-risk paragraphs, keeping the lowest-risk version that preserves meaning.",
      },
      {
        title: "Numbers, citations & layout locked",
        description:
          "Numbers, percentages, and APA citations are verified programmatically; any drift triggers an automatic rollback. Headings, tables, and references stay untouched.",
      },
      {
        title: "Blind independent re-check",
        description:
          "Final verification runs on a separate set of models not used during selection, paired with guarded grammar and academic register polishing.",
      },
      {
        title: "Turnitin <20% probability check",
        description:
          "Standalone format-invariant 6-model ensemble estimating 0%, <20%, and 100% probabilities in 10–30 seconds. Never stored in Turnitin or our database.",
      },
    ],
  },
  process: {
    eyebrow: "How it works",
    title: "Upload, wait 3–8 minutes, download.",
    description:
      "No sign-up and no waiting for manual quotes. Use the AI detector and automated rewriter independently or together.",
    steps: [
      {
        title: "Upload a DOCX or TXT draft",
        description:
          "Pre-screen your risk on the AI detector page, or upload directly to the automated rewriter (up to 1,200 words during testing).",
      },
      {
        title: "Automated rewriting & verification",
        description:
          "Our self-hosted engine scores paragraphs, rewrites only high-risk sections, polishes grammar, and checks every number, APA citation, and layout element.",
      },
      {
        title: "Download with before/after report",
        description:
          "Review the local before/after probability comparison and quality checks, then download your layout-preserved Word document.",
      },
    ],
    note: "Currently in temporary pre-launch testing — free to try with no payment taken. Alipay HK billing will be added at full launch.",
  },
  pricing: {
    eyebrow: "Pricing",
    title: "Automated compute pricing — a fraction of manual editing.",
    description:
      "Free during temporary testing. Planned launch prices below are in Hong Kong dollars and scale down progressively with length.",
    estimateLabel: "Interactive word-count estimator",
    carousellLink: "View listing",
    turnitinNote:
      "All probabilities are local statistical estimates, not official Turnitin scores. Drafts are never submitted to Turnitin's repository.",
    rangeHeader: "Word range",
    rateHeader: "Planned launch rate",
    tiers: [
      { range: "Up to 600 words", rate: "HK$25", note: "Base price (includes before/after check)" },
      { range: "601–1,500 words", rate: "$0.03 per extra word", note: "1,200-word cap during testing" },
      { range: "1,501–3,000 words", rate: "$0.025 per extra word", note: "Opens at full launch" },
      { range: "3,001+ words", rate: "$0.02 per extra word", note: "Opens at full launch" },
    ],
    examplesLabel: "Planned price examples",
    examples: [
      { words: "600 words", amount: "HK$25" },
      { words: "1,200 words", amount: "HK$43" },
      { words: "2,000 words", amount: "HK$64.5" },
    ],
    cta: "Try automated rewrite free",
    note: "Free during temporary testing with no payment collected. Progressive tiers apply to words above 600.",
    gearTitle: "Service 2: Standalone Turnitin <20% Probability Check",
    gearDescription:
      "Only want to check your risk without rewriting? Run our local 6-model estimator independently in 10–30 seconds.",
    gearColumns: {
      tier: "Service",
      time: "Typical time",
      fee: "Planned price",
      note: "Temporary test",
    },
    gearRows: [
      {
        tier: "Automated AI-reduction rewrite (/rewriter)",
        time: "~3–8 minutes",
        fee: "From HK$25 (≤600 words)",
        note: "Free test (up to 1,200 words)",
      },
      {
        tier: "Turnitin probability pre-screen (/detector)",
        time: "~10–30 seconds",
        fee: "HK$3 / check",
        note: "Free test (up to 4 MB)",
      },
    ],
    gearNote:
      "Need to test a draft longer than 1,200 words or have technical questions? Reach out on WhatsApp.",
  },
  trust: {
    eyebrow: "Honest boundaries & safeguards",
    title: "Clear about what software can — and cannot — promise.",
    description:
      "Naturalizer is an automated academic rewriting and local risk-triage platform. We enforce strict programmatic checks and never make misleading guarantee claims.",
    items: [
      {
        title: "Programmatic fact & citation lock",
        description:
          "Numbers, percentages, and APA citations are verified automatically; any alteration is rolled back to the original paragraph.",
      },
      {
        title: "Transparent before/after metrics",
        description:
          "Every run reports before/after local risk estimates, tail paragraph risk, and independent blind-model scores.",
      },
      {
        title: "No repository, no text database",
        description:
          "Files run only on our self-hosted server and are never sent to Turnitin or saved in a database; temporary copies are cleared automatically.",
      },
      {
        title: "No 'guaranteed pass' claims",
        description:
          "Scores are local statistical estimates, not official Turnitin reports. We do not ghostwrite or guarantee any grade or detector result.",
      },
    ],
    note: "For full scope, liability limits, and data handling, see the",
    terms: "Terms",
    privacy: "Privacy Policy",
    and: "and",
  },
  whyDirect: {
    eyebrow: "Why automated tools",
    title: "Skip the back-and-forth. Get results in minutes.",
    description:
      "Automated rewriting and local probability pre-screening work side by side in one place.",
    items: [
      {
        title: "Done in minutes",
        description:
          "Checks take ~10–30 seconds and rewrites take ~3–8 minutes, with no waiting for manual schedules.",
      },
      {
        title: "Compute-based pricing",
        description:
          "Planned launch pricing starts at HK$25 for 600 words and HK$3 per standalone check — free during testing.",
      },
      {
        title: "Verify & download instantly",
        description:
          "Download your layout-preserved Word file immediately and re-check it anytime.",
      },
    ],
    comparisonTitle: "Two automated tools — use separately or together.",
    comparisonBadge: "Dual workflow",
    directLabel: "Automated AI rewriter",
    directDescription: "DOCX / TXT · 3–8 min · Planned from HK$25",
    carousellLabel: "Turnitin probability check",
    carousellDescription: "PDF / DOCX / TXT · 10–30s · Planned HK$3/check",
  },
  track: {
    eyebrow: "Order status",
    title: "Track your order.",
    description: "Enter your tracking code to see the latest status.",
    label: "Tracking code",
    placeholder: "TRK-XXXXX-XXXXX",
    submit: "Check status",
    checking: "Checking…",
    autoRefresh: "Updates every 10 seconds",
    lastUpdated: "Last updated",
    orderId: "Order number",
    words: "Words",
    turnaround: "Turnaround",
    notFoundTitle: "Order not found",
    notFoundBody: "Check the tracking code or contact us on WhatsApp.",
    errorTitle: "Could not check status",
    errorBody: "Check your connection and try again.",
    retry: "Try again",
    cancelled: "This order has been cancelled.",
    stages: ["Received", "Quoted", "Confirmed", "In progress", "Completed"],
    help: "This page only shows status and never displays personal details.",
  },
  order: {
    eyebrow: "Automated tools",
    title: "Try it directly during testing.",
    description:
      "No intake form required during temporary testing — upload directly on the rewriter or detector page.",
    bullets: [
      "No account or contact details needed",
      "Free during temporary testing",
      "DOCX / TXT for rewriting; PDF / DOCX / TXT for checking",
      "Alipay HK planned at full launch",
    ],
    carousellTitle: "Long draft or technical question?",
    carousellDescription:
      "If your draft exceeds the 1,200-word test cap, feel free to contact us.",
    carousellCta: "Open Carousell",
    formTitle: "Quick estimate",
    formDescription: "Enter your word count to preview planned launch pricing.",
    fields: {
      name: "Name",
      namePlaceholder: "Your name",
      referral: "How did you hear about us?",
      referralPlaceholder: "Select (optional)",
      referralOptions: [
        "Instagram",
        "Threads",
        "Carousell",
        "Friend / referral",
        "Search engine",
        "Other",
      ],
      referralHint: "Optional.",
      language: "Language",
      languageOptions: ["English", "Bilingual", "Chinese"],
      documentType: "Document type",
      docKindOptions: ["Academic", "Non-academic"],
      docKindHints: [
        "English essays, chapters, abstracts, reports",
        "General English articles or statements",
      ],
      gear: "Mode",
      gearOptions: ["Automated", "Automated", "Automated"],
      gearFeeIncluded: "Included",
      gearDescriptions: [
        "Automated high-risk paragraph rewriting.",
        "Automated high-risk paragraph rewriting.",
        "Automated high-risk paragraph rewriting.",
      ],
      gearNonAcademicNote: "Currently optimised for English academic drafts.",
      gearMinutesSuffix: "minutes",
      words: "Word count",
      wordsPlaceholder: "e.g. 600",
      wordsHint: "Use the word count from Word.",
      deadline: "Date",
      notes: "Notes",
      notesPlaceholder: "Optional notes…",
      consent:
        "I confirm this draft is my own work and understand results are generated automatically with no detector guarantee.",
      legalPrefix: "By submitting, you agree to the",
      termsLink: "Terms",
      privacyLink: "Privacy Policy",
      and: "and",
    },
    quote: {
      title: "Planned launch estimate",
      words: "Words",
      wordSuffix: "words",
      baseAmount: "Word-count fee",
      gearFee: "Extra fee",
      total: "Estimated total",
      empty: "Enter a word count to see the estimate",
      includedNote: "Includes the first 600 words",
      id: "Estimate ID",
      saving: "Calculating…",
      saveError: "Could not save estimate.",
      saveNote: "Local estimate only.",
      copy: "Copy estimate",
      copied: "Copied",
      localNote: "Free during testing — no order created.",
      note: "Progressive tiers apply above 600 words; free during temporary testing.",
    },
    submit: "Open automated rewriter",
    submitting: "Working…",
    errors: {
      name: "Please enter a name.",
      words: "Please enter a valid word count.",
      consent: "Please confirm the terms first.",
      network: "Request failed. Please try again.",
    },
    success: {
      handoffTitle: "Copied",
      receivedTitle: "Copied",
      handoffText: "Estimate copied.",
      receivedText: "Estimate copied.",
      orderId: "ID",
      trackingCode: "Tracking code",
      track: "Track",
      quote: "Estimated total",
      words: "Word count",
      docKind: "Document type",
      gear: "Mode",
      gearFee: "Extra fee",
      copy: "Copy",
      copied: "Copied",
      carousell: "Open Carousell",
      whatsapp: "Open WhatsApp",
      reset: "Reset",
      next: "Next step",
      nextText: "Continue to the automated rewriter or AI detector page.",
    },
  },
  faq: {
    eyebrow: "FAQ",
    title: "What to know before trying.",
    description: "How automation works, planned pricing, accuracy limits, and privacy.",
    contactPrompt: "Still have a question?",
    contactLink: "Message us on WhatsApp",
    items: [
      {
        question: "Is this automated software or manual editing?",
        answer:
          "Fully automated software. Both the AI probability pre-screen and the AI-reduction rewriter run automatically on our self-hosted pipeline, without manual editing — making turnaround much faster and pricing far lower.",
      },
      {
        question: "Is it free right now? What is the planned launch pricing?",
        answer:
          "Yes — both services are free during temporary pre-launch testing (1,200-word cap on rewriting, no payment collected). Planned launch pricing is HK$25 for the first 600 words of rewriting, then progressively HK$0.03/word (601–1,500), HK$0.025/word (1,501–3,000), and HK$0.02/word (3,001+); standalone AI probability checks are HK$3 each.",
      },
      {
        question: "Will the rewriter alter my numbers, APA citations, or Word formatting?",
        answer:
          "No. Numbers, percentages, and APA citations are locked and verified programmatically after each rewrite; any mismatch is automatically rolled back. Headings, tables, references, and Word layout are preserved.",
      },
      {
        question: "Which languages and file formats are supported?",
        answer:
          "The automated rewriter is currently optimised for English academic drafts in DOCX and TXT formats. The AI probability pre-screen supports PDF, DOCX, TXT, or pasted text.",
      },
      {
        question: "Can you guarantee a Turnitin score under 20% or 0%?",
        answer:
          "No. No tool can guarantee third-party detector scores. Our pipeline targets a local safety margin and verifies with independent blind models, but outputs remain statistical estimates. Always review your full draft before submission.",
      },
      {
        question: "Will my paper be added to Turnitin's database or stored?",
        answer:
          "Never. All scoring and rewriting run on our self-hosted server — drafts are never sent to Turnitin and never written to a database. Detector temp files are deleted immediately and rewrite outputs are cleared automatically.",
      },
      {
        question: "How long does processing take?",
        answer:
          "Standalone AI checks typically finish in 10–30 seconds. Automated rewrites typically take 3–8 minutes depending on length, risky paragraphs, and queue depth.",
      },
      {
        question: "Do you ghostwrite assignments?",
        answer:
          "No. You must upload a draft you wrote yourself, and you remain responsible for its arguments, citations, and academic integrity.",
      },
    ],
  },
  cta: {
    eyebrow: "Temporary test open",
    title: "Try the automated rewriter and AI check for free.",
    description:
      "No sign-up and no payment. Pre-screen your risk or upload a Word file to test automated rewriting.",
    primary: "Start automatic rewrite",
    secondary: "Try Turnitin AI pre-screen",
    note: "Free during testing (1,200-word cap) · Planned from HK$25 · Detector HK$3/check",
  },
  footer: {
    tagline:
      "Automated English academic AI-reduction rewriter & Turnitin <20% probability pre-screen (temporary test).",
    services: "Features",
    about: "Safeguards",
    pricing: "Pricing",
    order: "AI rewrite",
    track: "Order status",
    faq: "FAQ",
    contact: "Contact",
    terms: "Terms",
    privacy: "Privacy",
    carousell: "Carousell listing",
    seller: "Carousell seller",
    payment: "Billing status",
    paymentValue: "Free during testing (Alipay HK at launch)",
    disclaimer:
      "Naturalizer is an independent automated software service and is not affiliated with Turnitin LLC. We do not ghostwrite; all probabilities are local statistical estimates and do not guarantee any grade, academic outcome, or third-party AI detector score. Turnitin is a registered trademark of Turnitin LLC.",
    serviceRulesTitle: "Testing & usage notes",
    serviceRules: [
      {
        title: "Fully automated pipeline",
        body:
          "Both rewriting and probability checks run automatically on self-hosted models with no manual editing.",
      },
      {
        title: "Free testing & caps",
        body:
          "Free during temporary testing with a 1,200-word cap for rewriting and a 4 MB cap for detection.",
      },
      {
        title: "No repository storage",
        body:
          "Files are never submitted to Turnitin or saved in our database; temporary files are cleared automatically.",
      },
      {
        title: "No official score guarantee",
        body:
          "Outputs are local statistical estimates, not official Turnitin scores. Always review before submitting.",
      },
    ],
    copyright: "Naturalizer. All rights reserved.",
  },
};

export const content = { zh, en } as const;

export type Locale = keyof typeof content;
