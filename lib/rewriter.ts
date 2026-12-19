export const REWRITER_MAX_BYTES = 2 * 1024 * 1024;
export const REWRITER_ACCEPT = ".docx,.txt";
export const REWRITER_EXTENSIONS = ["docx", "txt"] as const;

export type RewriterStatus = "queued" | "running" | "done" | "error";

/** Stages reported by the rewrite pipeline, in the order they happen. */
export const REWRITER_STAGES = [
  "analyzing",
  "scoring",
  "rewriting",
  "polishing",
  "verifying",
] as const;

export type RewriterStage = (typeof REWRITER_STAGES)[number];

export interface RewriterMetrics {
  p_turnitin_lt20: number | null;
  p_turnitin_100: number | null;
  v2_score: number | null;
  raw_p90: number | null;
}

export interface RewriterSummary {
  selection: string | null;
  before: RewriterMetrics | null;
  after: RewriterMetrics & {
    safe_pass: boolean;
    triage_pass: boolean;
    xlmr_veto: boolean;
  };
  independent: { before: number | null; after: number | null };
  facts_altered: number | null;
  citations_ok: boolean | null;
  format_ok: boolean | null;
  qa_overall: string | null;
  words_before: number | null;
  words_after: number | null;
  word_ratio: number | null;
  paragraphs_changed: number | null;
  paragraphs_total: number | null;
  passes: number;
  polish: {
    applied: boolean;
    register_fixes: number | null;
    languagetool_fixes: number | null;
  };
}

export interface RewriterJob {
  id?: string;
  status: RewriterStatus;
  words?: number;
  elapsed?: number;
  stage?: string | null;
  stage_info?: { step?: number; total?: number };
  position?: number;
  result?: RewriterSummary;
  guarantee_refund?: number;
  error?: string;
}

export type RewriterOutcome = "already_safe" | "safe" | "target" | "partial";

/**
 * How the result should be described. "safe" means the local margin was met
 * (P(<20%) >= 0.75, tail < 25, P(100%) < 0.05). It is never an official
 * Turnitin score, and the copy around it says so.
 */
export function rewriterOutcome(result: RewriterSummary): RewriterOutcome {
  if (result.selection === "already_turnitin_safe") return "already_safe";
  if (result.after.safe_pass) return "safe";
  if (result.after.triage_pass) return "target";
  return "partial";
}

export function percent(value: number | null | undefined, digits = 0) {
  const p = Number(value) * 100;
  if (value == null || !Number.isFinite(p)) return "—";
  return `${p.toFixed(digits)}%`;
}
