"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Clock3,
  HelpCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import { useAuth } from "@/components/auth-provider";
import {
  DetectScanIcon,
  PrivacyShieldIcon,
  UploadDocumentArt,
} from "@/components/brand-icons";
import { DetectorResultPanel } from "@/components/detector/detector-result-panel";
import { EngineStatusBar } from "@/components/engine-status-bar";
import { useSite } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { copyFor } from "@/lib/detector-copy";
import {
  DETECTOR_ACCEPT,
  DETECTOR_MAX_BYTES,
  extensionOf,
  formatBytes,
  type DetectorJob,
  type DetectorResult,
} from "@/lib/detector";
import { cn } from "@/lib/utils";

type Mode = "file" | "text";
type UiStatus = "idle" | "queued" | "running" | "done" | "error";
type SampleKey = "safe" | "borderline" | "high";

const DETECTOR_DRAFT_KEY = "nat_detector_draft_v1";
const DETECTOR_JOB_KEY = "nat_detector_job_v1";
const DETECTOR_JOB_TTL_MS = 55 * 60_000;

interface SavedDetectorState {
  jobId: string;
  startedAt: number;
  status: UiStatus;
  elapsed: number;
  result: DetectorResult | null;
  savedAt: number;
}

function readSavedDetector(): SavedDetectorState | null {
  try {
    const raw = window.sessionStorage.getItem(DETECTOR_JOB_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedDetectorState;
    if (!parsed?.jobId || Date.now() - (parsed.savedAt || 0) > DETECTOR_JOB_TTL_MS) {
      window.sessionStorage.removeItem(DETECTOR_JOB_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeSavedDetector(state: SavedDetectorState | null) {
  try {
    if (!state) {
      window.sessionStorage.removeItem(DETECTOR_JOB_KEY);
    } else {
      window.sessionStorage.setItem(DETECTOR_JOB_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore storage quota errors
  }
}

const SAMPLE_RESULTS: Record<SampleKey, DetectorResult> = {
  safe: {
    p_turnitin_0: 0.68,
    p_turnitin_lt20: 0.86,
    p_turnitin_1_19: 0.18,
    p_turnitin_20_99: 0.12,
    p_turnitin_100: 0.02,
    v2_score: 11,
    v2_band: "low",
    raw_p90: 14.2,
    words: 1180,
    n_sentences: 54,
    model: "tri_prob_agent/multi_core2_lite_clean",
    note: "sample",
    sentences: [
      {
        i: 0,
        paragraph: 0,
        text: "Housing prices around Kwun Tong rose sharply after the industrial rezoning wave in 2012, yet local retail rents did not follow the same curve.",
        prob: 0.08,
        band: "low",
        words: 25,
      },
      {
        i: 1,
        paragraph: 0,
        text: "Drawing on Rating and Valuation Department records, this essay argues that transit upgrades benefited residential developers far more than small ground-floor tenants.",
        prob: 0.12,
        band: "low",
        words: 23,
      },
    ],
  },
  borderline: {
    p_turnitin_0: 0.21,
    p_turnitin_lt20: 0.45,
    p_turnitin_1_19: 0.24,
    p_turnitin_20_99: 0.48,
    p_turnitin_100: 0.07,
    v2_score: 38,
    v2_band: "borderline",
    raw_p90: 44.5,
    words: 1240,
    n_sentences: 58,
    model: "tri_prob_agent/multi_core2_lite_clean",
    note: "sample",
    sentences: [
      {
        i: 0,
        paragraph: 0,
        text: "Urban transit investment in Hong Kong has historically been financed through the Rail-plus-Property model (Cervero & Murakami, 2009).",
        prob: 0.18,
        band: "low",
        words: 19,
      },
      {
        i: 1,
        paragraph: 0,
        text: "Furthermore, this multifaceted framework plays a pivotal role in fostering sustainable urban development across high-density metropolitan regions.",
        prob: 0.78,
        band: "high",
        words: 18,
      },
      {
        i: 2,
        paragraph: 0,
        text: "However, field interviews with Sha Tin shopkeepers suggest that rising management fees offset much of the pedestrian footfall gain.",
        prob: 0.14,
        band: "low",
        words: 20,
      },
      {
        i: 3,
        paragraph: 1,
        text: "In conclusion, balancing fiscal self-sufficiency with equitable neighbourhood access remains a critical challenge for contemporary planners.",
        prob: 0.56,
        band: "borderline",
        words: 17,
      },
    ],
  },
  high: {
    p_turnitin_0: 0.02,
    p_turnitin_lt20: 0.11,
    p_turnitin_1_19: 0.09,
    p_turnitin_20_99: 0.37,
    p_turnitin_100: 0.52,
    v2_score: 79,
    v2_band: "high",
    raw_p90: 88.6,
    words: 1090,
    n_sentences: 49,
    model: "tri_prob_agent/multi_core2_lite_clean",
    note: "sample",
    sentences: [
      {
        i: 0,
        paragraph: 0,
        text: "In today's rapidly evolving digital landscape, artificial intelligence has emerged as a transformative force that reshapes educational paradigms worldwide.",
        prob: 0.94,
        band: "high",
        words: 19,
      },
      {
        i: 1,
        paragraph: 0,
        text: "Moreover, it is imperative to delve into the nuanced interplay between technological innovation and institutional integrity.",
        prob: 0.89,
        band: "high",
        words: 17,
      },
      {
        i: 2,
        paragraph: 0,
        text: "A 2024 survey of 412 Hong Kong undergraduates reported mixed attitudes toward automated writing feedback (Leung, 2024).",
        prob: 0.22,
        band: "low",
        words: 18,
      },
    ],
  },
};

/**
 * Public detector form. The heavy inference runs on a separate API; this
 * component only submits a small job and polls its status, so Vercel never
 * has to host torch or keep a function alive for the full model run.
 */
export function DetectorClient() {
  const { locale } = useSite();
  const { user, billingEnforced, refreshUser } = useAuth();
  const copy = copyFor(locale);

  const [mode, setMode] = useState<Mode>("file");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<UiStatus>("idle");
  const [showGuide, setShowGuide] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<DetectorResult | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [sampleKey, setSampleKey] = useState<SampleKey>("borderline");

  const inputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedRef = useRef(0);
  const pollFailCountRef = useRef(0);
  const resultRef = useRef<HTMLDivElement>(null);

  // Restore draft text and active/completed audit state across reloads
  useEffect(() => {
    try {
      const draft = window.sessionStorage.getItem(DETECTOR_DRAFT_KEY);
      if (draft) setText(draft);
    } catch {
      // ignore
    }
    const saved = readSavedDetector();
    if (!saved) return;
    startedRef.current = saved.startedAt || Date.now();
    if (saved.status === "done" && saved.result) {
      setResult(saved.result);
      setElapsed(saved.elapsed || 0);
      setStatus("done");
    } else if (saved.status === "queued" || saved.status === "running") {
      setBusy(true);
      setStatus(saved.status);
      setElapsed(
        Math.max(0, Math.floor((Date.now() - (saved.startedAt || Date.now())) / 1000))
      );
      poll(saved.jobId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist pasted text in sessionStorage so switching to /billing never loses it
  useEffect(() => {
    try {
      if (text) {
        window.sessionStorage.setItem(DETECTOR_DRAFT_KEY, text);
      } else {
        window.sessionStorage.removeItem(DETECTOR_DRAFT_KEY);
      }
    } catch {
      // ignore
    }
  }, [text]);

  // Warn before accidental reload/close while analysis is running
  useEffect(() => {
    if (!busy) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [busy]);

  useEffect(() => {
    if (!busy) return;
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [busy]);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearTimeout(pollRef.current);
    };
  }, []);

  useEffect(() => {
    if (result && window.innerWidth < 1024) {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  function errorText(code: string) {
    const messages = copy.errors as Record<string, string>;
    return messages[code] || copy.errors.generic;
  }

  function chooseFile(next: File | undefined) {
    if (!next) return;
    const ext = extensionOf(next.name);
    if (!["pdf", "docx", "txt"].includes(ext)) {
      setError(copy.form.unsupported);
      return;
    }
    if (next.size > DETECTOR_MAX_BYTES) {
      setError(copy.form.tooLarge);
      return;
    }
    setError("");
    setFile(next);
    setStatus("idle");
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    chooseFile(event.target.files?.[0]);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    chooseFile(event.dataTransfer.files?.[0]);
  }

  async function submit() {
    if (busy) return;
    if (mode === "file" && !file) {
      setError(copy.form.emptyFile);
      return;
    }
    if (mode === "text" && !text.trim()) {
      setError(copy.form.emptyText);
      return;
    }

    if (pollRef.current) clearTimeout(pollRef.current);
    setError("");
    setResult(null);
    setBusy(true);
    setStatus("queued");
    setElapsed(0);
    startedRef.current = Date.now();

    try {
      const response =
        mode === "file" && file
          ? await fetch("/api/detector/jobs", {
              method: "POST",
              headers: {
                "content-type": "application/octet-stream",
                "x-filename": encodeURIComponent(file.name),
              },
              body: file,
            })
          : await fetch("/api/detector/jobs", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ text }),
            });

      const payload = (await response.json().catch(() => null)) as
        | { job_id?: string; error?: string }
        | null;

      if (!response.ok) {
        throw new Error(payload?.error || "generic");
      }
      if (!payload?.job_id) {
        throw new Error("generic");
      }

      setStatus("running");
      pollFailCountRef.current = 0;
      refreshUser().catch(() => {});
      writeSavedDetector({
        jobId: payload.job_id,
        startedAt: startedRef.current,
        status: "running",
        elapsed: 0,
        result: null,
        savedAt: Date.now(),
      });
      poll(payload.job_id);
    } catch (cause) {
      setBusy(false);
      setStatus("error");
      setError(errorText(cause instanceof Error ? cause.message : "generic"));
    }
  }

  async function poll(jobId: string) {
    try {
      const response = await fetch(`/api/detector/jobs/${jobId}`, {
        cache: "no-store",
        headers: { accept: "application/json" },
      });
      const payload = (await response.json().catch(() => null)) as
        | DetectorJob
        | null;

      if (!response.ok || !payload) {
        if (response.status === 404) {
          writeSavedDetector(null);
          throw new Error(payload?.error || "job_not_found");
        }
        throw new Error(payload?.error || "upstream_error");
      }

      pollFailCountRef.current = 0;

      if (payload.status === "done" && payload.result) {
        const finalElapsed = Math.round(payload.elapsed || 0);
        setResult(payload.result);
        setElapsed(finalElapsed);
        setStatus("done");
        setBusy(false);
        writeSavedDetector({
          jobId,
          startedAt: startedRef.current,
          status: "done",
          elapsed: finalElapsed,
          result: payload.result,
          savedAt: Date.now(),
        });
        return;
      }

      if (payload.status === "error") {
        writeSavedDetector(null);
        throw new Error(payload.error || "upstream_error");
      }

      if (Date.now() - startedRef.current > 180_000) {
        writeSavedDetector(null);
        throw new Error("timeout");
      }
      setStatus(payload.status === "queued" ? "queued" : "running");
      pollRef.current = setTimeout(() => poll(jobId), 1200);
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : "generic";
      if (msg !== "job_not_found" && msg !== "timeout" && pollFailCountRef.current < 4) {
        pollFailCountRef.current += 1;
        pollRef.current = setTimeout(
          () => poll(jobId),
          1500 * pollFailCountRef.current
        );
        return;
      }
      setBusy(false);
      setStatus("error");
      setError(errorText(msg));
    }
  }

  const statusText =
    status === "queued"
      ? copy.form.statusQueued
      : status === "running"
        ? `${copy.form.statusRunning} · ${elapsed}s`
        : status === "done"
          ? `${copy.form.statusDone} · ${elapsed}s`
          : status === "error"
            ? copy.form.statusError
            : copy.form.statusIdle;

  const isWorkspace = Boolean(user);
  const sampleEssayParagraph =
    "Artificial intelligence has fundamentally transformed contemporary academic workflows across higher education institutions. Moreover, it is imperative to delve into the nuanced interplay between technological innovation and institutional integrity when evaluating student writing. A 2024 survey of 412 Hong Kong undergraduates reported mixed attitudes toward automated writing feedback (Leung, 2024). While many students welcome structural clarity, faculty members continue to emphasize transparent authorship and critical reasoning in assessed coursework.";

  return (
    <section
      className={cn(
        isWorkspace
          ? "min-h-full bg-background"
          : "border-b border-border/60 bg-muted/30"
      )}
    >
      {isWorkspace ? (
        <div className="surface-glass sticky top-14 z-30 border-b border-border/70 dark:border-white/[0.07] lg:top-0">
          <div className="mx-auto flex h-14 w-full max-w-[1160px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/15">
                <DetectScanIcon className="h-[18px] w-[18px]" />
              </span>
              <h1 className="truncate text-base font-semibold tracking-tight text-foreground">
                {locale === "zh" ? "AI 風險預檢" : "AI Pre-screen"}
              </h1>
              <span className="hidden rounded-full border border-border/80 bg-card/80 px-2.5 py-0.5 text-[11px] text-muted-foreground sm:inline-flex">
                {locale === "zh" ? "1 點 / 次 · 零入庫" : "1 cr / scan · Zero-repo"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowGuide((prev) => !prev)}
                className="h-8 gap-1.5 rounded-full px-3 text-xs text-muted-foreground hover:text-foreground"
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === "zh" ? "指標說明" : "Guide"}</span>
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <div
        className={cn(
          "mx-auto w-full",
          isWorkspace
            ? "max-w-[1160px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
            : "max-w-6xl px-6 py-16 md:py-24"
        )}
      >
        {isWorkspace ? (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-[26px]">
                {locale === "zh" ? "開始新的風險預檢" : "New AI risk pre-screen"}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {locale === "zh"
                  ? "上傳英文論文（PDF / DOCX / TXT）或貼上段落，逐句標註 Turnitin 風險。異常自動退點。"
                  : "Upload an English draft (PDF / DOCX / TXT) or paste text for sentence-level Turnitin risk highlights."}
              </p>
            </div>
            {showGuide ? (
            <div className="mb-5 grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-foreground">
                  {copy.result.readMore}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {copy.result.readMoreBody}
                </p>
                <div className="mt-3 space-y-2 border-t border-border pt-3">
                  {[
                    ["0%", copy.result.zeroDesc],
                    ["<20%", copy.result.lowDesc],
                    ["100%", copy.result.highDesc],
                  ].map(([label, description]) => (
                    <div key={label} className="flex items-start gap-2.5">
                      <span className="mt-0.5 w-11 shrink-0 rounded bg-muted px-1.5 py-0.5 text-center text-[10px] font-semibold tabular-nums text-foreground">
                        {label}
                      </span>
                      <span className="text-xs leading-relaxed text-muted-foreground">
                        {description}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-border/70 bg-muted/30 p-4">
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    {copy.page.privacy}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {locale === "zh"
                      ? "請上傳英文論文本體（建議 ≥150 字），不要上傳 Turnitin 報告 PDF 封面；若系統異常未能完成分析，扣除的點數將自動全額退回。"
                      : "Upload your English paper body (150+ words recommended), not a Turnitin PDF cover. Any failed run is refunded in full."}
                  </p>
                </div>
                <EngineStatusBar mode="detector" />
              </div>
            </div>
            ) : null}
          </>
        ) : (
          <>
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
                {copy.page.eyebrow}
              </p>
              <h1 className="mt-3 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-foreground sm:text-5xl md:text-6xl">
                {copy.page.title}
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
                {copy.page.description}
              </p>
              <EngineStatusBar mode="detector" />
            </div>

            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {locale === "zh"
                  ? "防浪費點數提示：請上傳英文論文本體（建議 ≥150 字），不要上傳 Turnitin 報告 PDF 封面；若系統異常未能完成分析，扣除的點數將自動全額退回。"
                  : "Tip to save credits: upload your English paper body (150+ words recommended), not a Turnitin PDF report cover. Any failed run is automatically refunded in full."}
              </span>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {copy.page.pillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-border bg-background/80 px-4 py-3.5 text-left"
                >
                  <p className="text-xs font-semibold text-foreground">
                    {pillar.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

        <div
          className={cn(
            isWorkspace
              ? "grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]"
              : "mt-8 grid gap-5 lg:grid-cols-[1.18fr_0.82fr]"
          )}
        >
          <Card className="min-w-0 overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4 dark:border-white/[0.06] sm:px-6">
              <div className="inline-flex rounded-full bg-muted/90 p-1 ring-1 ring-inset ring-border/60 dark:bg-white/[0.05] dark:ring-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setMode("file")}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    mode === "file"
                      ? "bg-card text-foreground shadow-[0_1px_3px_rgba(15,23,42,0.1)] dark:bg-white/[0.12] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  aria-pressed={mode === "file"}
                >
                  {copy.form.fileTab}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("text")}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    mode === "text"
                      ? "bg-card text-foreground shadow-[0_1px_3px_rgba(15,23,42,0.1)] dark:bg-white/[0.12] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  aria-pressed={mode === "text"}
                >
                  {copy.form.textTab}
                </button>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <PrivacyShieldIcon className="h-3.5 w-3.5" />
                {copy.page.privacyShort}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              {billingEnforced && !user ? (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs">
                  <span className="text-muted-foreground">
                    {locale === "zh"
                      ? "尚未登入 · Google 一鍵登入即送 1 點免費完整逐句高亮預檢"
                      : "Not signed in · Sign in with Google for 1 free full highlighted check"}
                  </span>
                  <Link
                    href="/billing"
                    className="font-medium text-primary hover:underline"
                  >
                    {locale === "zh" ? "立即登入 →" : "Sign in →"}
                  </Link>
                </div>
              ) : null}

              {mode === "file" ? (
                <div>
                  <input
                    ref={inputRef}
                    type="file"
                    accept={DETECTOR_ACCEPT}
                    onChange={onFileChange}
                    className="sr-only"
                  />
                  {!file ? (
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => inputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          inputRef.current?.click();
                        }
                      }}
                      onDragOver={(event) => {
                        event.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={onDrop}
                      className={cn(
                        "group relative flex min-h-[232px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-10 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isDragging
                          ? "scale-[1.005] border-primary bg-primary/[0.05]"
                          : "border-border/90 bg-background/60 hover:border-primary/45 hover:bg-muted/35 dark:border-white/[0.12] dark:bg-white/[0.015] dark:hover:bg-white/[0.03]"
                      )}
                    >
                      <UploadDocumentArt variant="detect" />
                      <p className="mt-3 text-sm font-semibold tracking-tight text-foreground">
                        {isDragging
                          ? locale === "zh"
                            ? "放開即可上傳檔案"
                            : "Drop to upload"
                          : copy.form.dropTitle}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {locale === "zh"
                          ? "點擊任意處選擇檔案，或直接拖曳到此 · 支援 PDF / DOCX / TXT（≤15 MB）"
                          : "Click anywhere or drag & drop · PDF, DOCX, TXT up to 15 MB"}
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 rounded-2xl border border-border/90 bg-background/70 p-4 transition-colors dark:border-white/[0.09] dark:bg-white/[0.02]">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-mono text-xs font-semibold text-primary ring-1 ring-primary/15">
                        {extensionOf(file.name).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {file.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatBytes(file.size)} ·{" "}
                          {locale === "zh" ? "已準備好進行預檢" : "Ready to scan"}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          onClick={() => inputRef.current?.click()}
                          className="h-8 rounded-full px-3 text-xs"
                        >
                          {locale === "zh" ? "更換" : "Replace"}
                        </Button>
                        <button
                          type="button"
                          aria-label={copy.form.remove}
                          title={copy.form.remove}
                          disabled={busy}
                          onClick={() => {
                            setFile(null);
                            if (inputRef.current) inputRef.current.value = "";
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <textarea
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    onKeyDown={(event) => {
                      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                        event.preventDefault();
                        submit();
                      }
                    }}
                    placeholder={copy.form.textPlaceholder}
                    spellCheck={false}
                    className="min-h-[240px] w-full resize-y rounded-xl border border-input bg-background px-4 py-3.5 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20"
                  />
                  <div className="mt-2.5 flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {text.trim()
                        ? `${text.trim().split(/\s+/).length.toLocaleString()} ${locale === "zh" ? "字" : "words"}`
                        : locale === "zh"
                          ? "建議 ≥150 字"
                          : "150+ words recommended"}
                    </span>
                    <div className="flex items-center gap-3">
                      {!text.trim() ? (
                        <button
                          type="button"
                          onClick={() => setText(sampleEssayParagraph)}
                          className="font-medium text-primary hover:underline"
                        >
                          {locale === "zh" ? "載入範例段落" : "Load sample"}
                        </button>
                      ) : (
                        <span className="hidden font-mono text-[11px] text-muted-foreground/80 sm:inline">
                          ⌘ / Ctrl + ↵
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {error ? (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-xs leading-relaxed text-destructive"
                >
                  <AlertCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    onClick={submit}
                    disabled={busy || (mode === "file" ? !file : !text.trim())}
                    className="rounded-full px-5"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {busy
                        ? copy.form.submitting
                        : user && billingEnforced
                          ? user.credits === 0 && user.freeTeaserRemaining > 0
                            ? locale === "zh"
                              ? `開始免費預檢（剩 ${user.freeTeaserRemaining} 次）`
                              : `Run free scan (${user.freeTeaserRemaining} left)`
                            : `${copy.form.submit} · ${locale === "zh" ? "1 點" : "1 cr"}`
                          : copy.form.submit}
                    </span>
                  </Button>
                  {status !== "idle" ? (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 text-xs",
                        status === "error"
                          ? "text-destructive"
                          : status === "done"
                            ? "text-primary"
                            : "text-muted-foreground"
                      )}
                      aria-live="polite"
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          busy
                            ? "animate-pulse bg-primary"
                            : status === "done"
                              ? "bg-primary"
                              : "bg-destructive"
                        )}
                      />
                      {statusText}
                    </span>
                  ) : null}
                </div>
                {busy ? (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-muted-foreground">
                    <Clock3 className="h-3 w-3" aria-hidden="true" />
                    {elapsed}s
                  </span>
                ) : null}
              </div>
            </div>
          </Card>

          {isWorkspace ? (
            <aside className="space-y-4 lg:sticky lg:top-20">
              {/* Card 1: Live Pre-flight Inspector */}
              <Card className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    {locale === "zh" ? "即時預檢狀態" : "Pre-flight Check"}
                  </h3>
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    ~15s
                  </span>
                </div>

                <ul className="mt-4 space-y-3 text-xs">
                  <li className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                        (mode === "file" && file) ||
                          (mode === "text" &&
                            text.trim().split(/\s+/).filter(Boolean).length >= 150)
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      <Check className="h-2.5 w-2.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-foreground">
                        {mode === "file"
                          ? file
                            ? file.name
                            : locale === "zh"
                              ? "等待選擇英文論文"
                              : "Waiting for file"
                          : text.trim()
                            ? `${text.trim().split(/\s+/).filter(Boolean).length.toLocaleString()} ${locale === "zh" ? "字" : "words"}`
                            : locale === "zh"
                              ? "等待貼上英文段落"
                              : "Waiting for text"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {mode === "file"
                          ? file
                            ? `${formatBytes(file.size)} · ${locale === "zh" ? "格式相容" : "Format ready"}`
                            : locale === "zh"
                              ? "支援 PDF / DOCX / TXT（≤15 MB）"
                              : "PDF / DOCX / TXT up to 15 MB"
                          : text.trim().split(/\s+/).filter(Boolean).length >= 150
                            ? locale === "zh"
                              ? "已達建議長度（≥150 字），判斷最準確"
                              : "Meets 150+ word accuracy threshold"
                            : locale === "zh"
                              ? "建議 ≥150 字以獲得穩定預測"
                              : "150+ words recommended for accuracy"}
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Check className="h-2.5 w-2.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-foreground">
                        {user && user.credits === 0 && user.freeTeaserRemaining > 0
                          ? locale === "zh"
                            ? `免費預檢體驗（剩 ${user.freeTeaserRemaining} 次）`
                            : `Free scan (${user.freeTeaserRemaining} left)`
                          : locale === "zh"
                            ? "本次預檢消耗 1 點"
                            : "1 credit per full scan"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {locale === "zh"
                          ? "系統異常未完成自動全額退點"
                          : "Auto-refunded if an error occurs"}
                      </p>
                    </div>
                  </li>
                </ul>

                {result ? (
                  <div className="mt-4 border-t border-border/70 pt-4 dark:border-white/[0.06]">
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="w-full rounded-full"
                    >
                      <Link href="/rewriter">
                        {locale === "zh"
                          ? "需要降重？前往自動改寫"
                          : "Need rewriting? Open Rewriter"}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                ) : null}
              </Card>

              {/* Card 2: Compact Turnitin Risk Legend + Engine Status */}
              <Card className="p-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {locale === "zh" ? "Turnitin 風險色標" : "Turnitin Risk Bands"}
                </h3>
                <div className="mt-3.5 space-y-2.5">
                  {[
                    [
                      "0%",
                      "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
                      locale === "zh" ? "極低風險，安全過關" : "Minimal AI signal",
                    ],
                    [
                      "<20%",
                      "bg-amber-500/12 text-amber-700 dark:text-amber-300",
                      locale === "zh"
                        ? "Turnitin 顯示 * 低風險區"
                        : "Turnitin * low-risk band",
                    ],
                    [
                      "20–99%",
                      "bg-rose-500/12 text-rose-700 dark:text-rose-300",
                      locale === "zh"
                        ? "偏高，建議針對高風險句改寫"
                        : "Elevated — rewrite flagged lines",
                    ],
                  ].map(([band, tone, desc]) => (
                    <div key={band} className="flex items-center gap-2.5 text-xs">
                      <span
                        className={cn(
                          "w-14 shrink-0 rounded-full px-2 py-0.5 text-center font-mono text-[10px] font-semibold tabular-nums",
                          tone
                        )}
                      >
                        {band}
                      </span>
                      <span className="text-muted-foreground">{desc}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 border-t border-border/70 pt-3.5 dark:border-white/[0.06]">
                  <EngineStatusBar mode="detector" />
                </div>
              </Card>
            </aside>
          ) : (
            <div className="flex flex-col gap-4">
              <Card className="p-5 shadow-none sm:p-6">
                <h2 className="text-sm font-medium text-foreground">
                  {copy.result.readMore}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {copy.result.readMoreBody}
                </p>
                <div className="mt-4 space-y-3 border-t border-border pt-4">
                  {[
                    ["0%", copy.result.zeroDesc],
                    ["<20%", copy.result.lowDesc],
                    ["100%", copy.result.highDesc],
                  ].map(([label, description]) => (
                    <div key={label} className="flex items-start gap-3">
                      <span className="mt-0.5 w-12 shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-center text-[10px] font-semibold tabular-nums text-foreground">
                        {label}
                      </span>
                      <span className="text-xs leading-relaxed text-muted-foreground">
                        {description}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="border-primary/15 bg-primary/[0.04] p-5 shadow-none sm:p-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-foreground">
                      {copy.page.privacy}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {copy.page.serviceNote}
                    </p>
                    <Link
                      href="/rewriter"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {copy.page.serviceCta}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>

        {result ? (
          <div ref={resultRef} className="mt-8 scroll-mt-24">
            <div className="mb-4">
              {!isWorkspace ? (
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
                  02 — AUDIT RESULT
                </p>
              ) : null}
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {copy.result.title}
              </h2>
            </div>
            <DetectorResultPanel
              result={result}
              elapsed={elapsed}
              locale={locale}
            />
          </div>
        ) : !isWorkspace ? (
          <div className="mt-12">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
                  {locale === "zh" ? "報告範例預覽" : "SAMPLE REPORT PREVIEW"}
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {locale === "zh"
                    ? "先看看三種結果長甚麼樣（安全時我們會主動叫你不要改寫）"
                    : "Preview all three outcomes (we advise against rewriting when safe)"}
                </h2>
              </div>
              <div className="inline-flex rounded-full border border-border bg-background p-1 text-xs">
                {(
                  [
                    ["safe", locale === "zh" ? "🟢 安全區" : "🟢 Safe"],
                    [
                      "borderline",
                      locale === "zh" ? "🟡 50/50 邊界" : "🟡 50/50 Borderline",
                    ],
                    ["high", locale === "zh" ? "🔴 高風險" : "🔴 High Risk"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSampleKey(key)}
                    className={cn(
                      "rounded-full px-3 py-1 font-medium transition-colors",
                      sampleKey === key
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <DetectorResultPanel
              result={SAMPLE_RESULTS[sampleKey]}
              locale={locale}
              isSample
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
