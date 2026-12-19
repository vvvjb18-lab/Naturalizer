export const DETECTOR_MAX_BYTES = 4 * 1024 * 1024;

export const DETECTOR_ACCEPT = ".pdf,.docx,.txt";

export type DetectorStatus = "queued" | "running" | "done" | "error";

export interface DetectorSentence {
  i: number;
  paragraph: number;
  text: string;
  prob: number;
  band: "high" | "borderline" | "low";
  words: number;
  locked?: boolean;
}

export interface DetectorResult {
  p_turnitin_0: number;
  p_turnitin_lt20: number;
  p_turnitin_100: number;
  p_turnitin_1_19: number;
  p_turnitin_20_99: number;
  v2_score: number;
  v2_band: string;
  raw_mean?: number;
  raw_p90?: number;
  model_mean_std?: number;
  xlmr_veto?: boolean;
  words: number;
  n_sentences: number;
  model: string;
  note: string;
  sentences?: DetectorSentence[];
  teaser_locked?: boolean;
  locked_count?: number;
}

export interface DetectorJob {
  id?: string;
  status: DetectorStatus;
  elapsed?: number;
  result?: DetectorResult;
  error?: string;
}

export function detectorErrorMessage(code: string | undefined) {
  return code || "generic";
}

export function formatProbability(value: number | undefined) {
  const p = Number(value) * 100;
  if (!Number.isFinite(p)) return "—";
  if (p > 0 && p < 0.1) return "<0.1%";
  return `${p.toFixed(p < 1 ? 2 : 1)}%`;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function extensionOf(name: string) {
  const index = name.lastIndexOf(".");
  return index >= 0 ? name.slice(index + 1).toLowerCase() : "";
}

export function detectorBandLabel(band: string | undefined, locale: "zh" | "en") {
  const zh: Record<string, string> = {
    low: "低",
    borderline: "邊界",
    mid: "中段",
    high: "高",
  };
  const en: Record<string, string> = {
    low: "low",
    borderline: "borderline",
    mid: "mid",
    high: "high",
  };
  if (!band) return "—";
  return (locale === "zh" ? zh : en)[band] || band;
}

export function detectorVerdict(
  result: Pick<DetectorResult, "p_turnitin_lt20" | "p_turnitin_100" | "xlmr_veto">
) {
  if (result.p_turnitin_100 >= 0.5) return "high" as const;
  if (result.xlmr_veto) return "mid" as const;
  if (result.p_turnitin_lt20 >= 0.5) return "low" as const;
  return "mid" as const;
}
