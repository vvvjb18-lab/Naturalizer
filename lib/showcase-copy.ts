export interface CalibrationSentence {
  text: string;
  band: "low" | "mid" | "high";
  prob: number;
  reasonZh: string;
  reasonEn: string;
}

export interface CalibrationCase {
  id: "human" | "ai_draft" | "rewritten";
  tabZh: string;
  tabEn: string;
  turnitinLabel: string;
  turnitinTone: "emerald" | "amber" | "rose";
  screenshotSrc: string;
  pSafe: number;
  pMid: number;
  pHigh: number;
  verdictZh: string;
  verdictEn: string;
  turnitinExplainZh: string;
  turnitinExplainEn: string;
  sentences: CalibrationSentence[];
}

export const CALIBRATION_CASES: CalibrationCase[] = [
  {
    id: "human",
    tabZh: "真實人類論文",
    tabEn: "Human Essay",
    turnitinLabel: "0% detected as AI",
    turnitinTone: "emerald",
    screenshotSrc: "/showcase/turnitin-0pct.png",
    pSafe: 94,
    pMid: 5,
    pHigh: 1,
    verdictZh: "低風險區間 · 建議直接提交，無須改寫",
    verdictEn: "Low Risk · Safe to submit directly without rewriting",
    turnitinExplainZh:
      "實測官方 Turnitin 報告顯示 0% AI。Naturalizer 預檢同步給出 94% 落入 <20% 安全區的機率，並主動建議無須浪費點數改寫。",
    turnitinExplainEn:
      "Official Turnitin report reads 0% AI. Naturalizer predicts a 94% probability of falling in the <20% safe band and actively advises against rewriting.",
    sentences: [
      {
        text: "A 2024 survey of 412 Hong Kong undergraduates revealed uneven trust in automated writing feedback across faculties (Leung, 2024).",
        band: "low",
        prob: 8,
        reasonZh: "句式自然、包含具體樣本數與文獻引用，屬典型人類學術寫作。",
        reasonEn: "Natural cadence with concrete sample size and citation.",
      },
      {
        text: "Engineering respondents valued quick grammar checks, whereas humanities students worried about flattening their voice.",
        band: "low",
        prob: 11,
        reasonZh: "對比論述節奏富變化，無機械式過渡模板。",
        reasonEn: "Varied clause structure with zero stock AI transitions.",
      },
      {
        text: "Rather than banning assistance outright, departments increasingly require brief disclosure notes alongside drafts.",
        band: "low",
        prob: 14,
        reasonZh: "觀點推進自然，未觸發 AI 生成特徵。",
        reasonEn: "Organic argument progression with low AI signal.",
      },
    ],
  },
  {
    id: "ai_draft",
    tabZh: "AI 生成初稿",
    tabEn: "Raw AI Draft",
    turnitinLabel: "100% detected as AI",
    turnitinTone: "rose",
    screenshotSrc: "/showcase/turnitin-high.png",
    pSafe: 4,
    pMid: 14,
    pHigh: 82,
    verdictZh: "高風險警示 · 建議處理高亮句段或自動改寫",
    verdictEn: "High Risk · Revise highlighted lines or run Auto Rewriter",
    turnitinExplainZh:
      "實測官方 Turnitin 報告顯示 100% detected as AI。Naturalizer 在 15 秒內標出高危句段，提示交稿前必須處理。",
    turnitinExplainEn:
      "Official Turnitin report flags 100% detected as AI. Naturalizer isolates the exact triggering sentences within 15 seconds.",
    sentences: [
      {
        text: "In the rapidly evolving landscape of higher education, artificial intelligence has fundamentally transformed contemporary academic workflows.",
        band: "high",
        prob: 96,
        reasonZh: "高頻 AI 開場模板（rapidly evolving landscape / fundamentally transformed）。",
        reasonEn: "High-frequency LLM opening clichés and uniform cadence.",
      },
      {
        text: "Moreover, it is imperative to delve into the nuanced interplay between technological innovation and institutional integrity.",
        band: "high",
        prob: 94,
        reasonZh: "典型過度工整銜接詞（Moreover, it is imperative to delve into the nuanced interplay）。",
        reasonEn: "Signature AI phrasing ('delve', 'nuanced interplay', 'imperative').",
      },
      {
        text: "Consequently, stakeholders must strike a delicate balance to foster sustainable and ethical adoption across diverse disciplines.",
        band: "high",
        prob: 91,
        reasonZh: "抽象總結句式（strike a delicate balance / foster sustainable），缺少具體論據。",
        reasonEn: "Abstract summary cadence with predictable token probabilities.",
      },
    ],
  },
  {
    id: "rewritten",
    tabZh: "Naturalizer 改寫後",
    tabEn: "After Naturalizer",
    turnitinLabel: "*% detected as AI (<20%)",
    turnitinTone: "amber",
    screenshotSrc: "/showcase/turnitin-lt20.png",
    pSafe: 89,
    pMid: 9,
    pHigh: 2,
    verdictZh: "已進入 <20% 安全區 · 原意與引用完整保留",
    verdictEn: "Within <20% Safe Band · Facts & citations preserved",
    turnitinExplainZh:
      "官方 Turnitin 對低於 20% 的結果以星號 (*%) 隱藏，代表落入安全區間。改寫後數據與 APA 引用原樣保留。",
    turnitinExplainEn:
      "Official Turnitin suppresses scores below 20% as *%, confirming safe-band status while preserving every fact and citation.",
    sentences: [
      {
        text: "Universities now face practical questions about how automated writing tools fit into assessed coursework.",
        band: "low",
        prob: 12,
        reasonZh: "改為具體直述句，移除空泛 AI 開場套話。",
        reasonEn: "Concrete academic framing with natural lexical variance.",
      },
      {
        text: "A 2024 survey of 412 Hong Kong undergraduates showed mixed reactions, with 18.4% reporting concern over grading consistency (Leung, 2024).",
        band: "low",
        prob: 9,
        reasonZh: "數字 412、18.4% 與 APA 引用 (Leung, 2024) 全部自動鎖定。",
        reasonEn: "Numbers (412, 18.4%) and APA citation locked verbatim.",
      },
      {
        text: "Clearer faculty guidelines help students use drafting aids responsibly without eroding independent analysis.",
        band: "mid",
        prob: 24,
        reasonZh: "輕微工整結構，整體仍穩處 <20% 安全線內。",
        reasonEn: "Mild structural regularity, well inside the <20% safe margin.",
      },
    ],
  },
];

export interface PipelineStageSpec {
  num: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  metricZh: string;
  metricEn: string;
}

export const PIPELINE_STAGES: PipelineStageSpec[] = [
  {
    num: "01",
    titleZh: "結構解析與區域鎖定",
    titleEn: "Document Structure Lock",
    descZh: "讀取 DOCX 段落、標題、表格與參考文獻（References），僅標記正文段落進入處理，非正文零觸碰。",
    descEn: "Parses DOCX headings, tables, and References so only body paragraphs enter rewriting.",
    metricZh: "標題 / 表格 / 參考文獻 100% 保留",
    metricEn: "Headings, tables & references untouched",
  },
  {
    num: "02",
    titleZh: "原稿三區間風險評分",
    titleEn: "Baseline Risk Scoring",
    descZh: "先估算全篇落入 Turnitin <20% 的機率，定位高風險段落；原本已安全的段落直接跳過不改。",
    descEn: "Scores baseline Turnitin <20% probability and skips paragraphs that are already safe.",
    metricZh: "安全段落零無謂改動",
    metricEn: "Safe paragraphs skipped automatically",
  },
  {
    num: "03",
    titleZh: "局部多候選學術改寫",
    titleEn: "Best-of-K Academic Rewriting",
    descZh: "為每個高風險段生成多組候選改寫，自動挑選語氣自然、原意一致且 AI 風險最低的版本。",
    descEn: "Generates multiple candidates per risky paragraph and selects the lowest-risk faithful version.",
    metricZh: "Best-of-3 候選擇優",
    metricEn: "Best-of-3 candidate selection",
  },
  {
    num: "04",
    titleZh: "文法與學術語境潤飾",
    titleEn: "Grammar & Register Polish",
    descZh: "修正標點、串字與不自然銜接，維持正式英文學術語氣，並確認潤飾後風險未有回升。",
    descEn: "Refines punctuation, spelling, and academic register while verifying no risk rebound.",
    metricZh: "維持正式英文學術水平",
    metricEn: "Preserves formal academic register",
  },
  {
    num: "05",
    titleZh: "獨立複查與未達標退點",
    titleEn: "Independent Verification & Refund",
    descZh: "逐項比對數字、百分比與 APA 引用，再由未參與改寫的模型複查；未達 <20% 目標自動退回點數。",
    descEn: "Verifies numbers and APA citations programmatically, re-scores independently, and auto-refunds if <20% is unmet.",
    metricZh: "未達 <20% 自動退回 3–5 點",
    metricEn: "Auto-refund 3–5 cr if <20% unmet",
  },
];
