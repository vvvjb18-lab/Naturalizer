"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  HelpCircle,
  Loader2,
  RotateCcw,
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
  PrivacyShieldIcon,
  RewriteSparkIcon,
  UploadDocumentArt,
} from "@/components/brand-icons";
import { EngineStatusBar } from "@/components/engine-status-bar";
import { useSite } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { extensionOf, formatBytes } from "@/lib/detector";
import { REWRITE_PRICING } from "@/lib/pricing";
import {
  REWRITER_ACCEPT,
  REWRITER_MAX_BYTES,
  REWRITER_STAGES,
  percent,
  rewriterOutcome,
  type RewriterJob,
  type RewriterStage,
  type RewriterSummary,
} from "@/lib/rewriter";
import { fill, rewriterText } from "@/lib/rewriter-copy";
import { cn } from "@/lib/utils";

type UiStatus = "idle" | "uploading" | "queued" | "running" | "done" | "error";

interface ErrorPayload {
  error?: string;
  words?: number;
  min?: number;
  max?: number;
}

const REWRITER_STORAGE_KEY = "nat_rewriter_state_v1";
const REWRITER_STATE_TTL_MS = 55 * 60_000;

interface SavedRewriterState {
  jobId: string;
  fileName: string;
  startedAt: number;
  status: UiStatus;
  elapsed: number;
  result: RewriterSummary | null;
  refundedCredits: number;
  savedAt: number;
}

function readSavedRewriter(): SavedRewriterState | null {
  try {
    const raw = window.localStorage.getItem(REWRITER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedRewriterState;
    if (!parsed?.jobId || Date.now() - (parsed.savedAt || 0) > REWRITER_STATE_TTL_MS) {
      window.localStorage.removeItem(REWRITER_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeSavedRewriter(state: SavedRewriterState | null) {
  try {
    if (!state) {
      window.localStorage.removeItem(REWRITER_STORAGE_KEY);
    } else {
      window.localStorage.setItem(REWRITER_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore storage quota errors
  }
}

function formatTail(value: number | null | undefined) {
  if (value == null || !Number.isFinite(Number(value))) return "—";
  return `${Number(value).toFixed(1)}%`;
}

function stageIndex(stage: string | null | undefined) {
  if (!stage) return -1;
  return REWRITER_STAGES.indexOf(stage as RewriterStage);
}

/**
 * Public automated rewriter client. Submits a DOCX/TXT upload to the
 * self-hosted pipeline, polls stage progress every 3s, and lets the user
 * download the rewritten DOCX once verification finishes.
 */
export function RewriterClient() {
  const { locale } = useSite();
  const { user, billingEnforced, refreshUser } = useAuth();
  const copy = rewriterText(locale);

  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<UiStatus>("idle");
  const [error, setError] = useState("");
  const [jobId, setJobId] = useState<string | null>(null);
  const [stage, setStage] = useState<string | null>(null);
  const [stageInfo, setStageInfo] = useState<{ step?: number; total?: number }>(
    {}
  );
  const [position, setPosition] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<RewriterSummary | null>(null);
  const [refundedCredits, setRefundedCredits] = useState(0);
  const [retuneBusy, setRetuneBusy] = useState(false);
  const [retuneUsed, setRetuneUsed] = useState(false);
  const [savedFileName, setSavedFileName] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedRef = useRef(0);
  const pollFailCountRef = useRef(0);
  const resultRef = useRef<HTMLDivElement>(null);

  const busy =
    status === "uploading" || status === "queued" || status === "running";

  // Warn before accidental tab close or reload while a rewrite is running
  useEffect(() => {
    if (!busy) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [busy]);

  // Restore active job or recent completed result across page reloads
  useEffect(() => {
    const saved = readSavedRewriter();
    if (!saved) return;
    setJobId(saved.jobId);
    setSavedFileName(saved.fileName || null);
    startedRef.current = saved.startedAt || Date.now();
    setElapsed(
      saved.status === "done"
        ? saved.elapsed
        : Math.max(0, Math.floor((Date.now() - (saved.startedAt || Date.now())) / 1000))
    );
    if (saved.status === "done" && saved.result) {
      setResult(saved.result);
      setRefundedCredits(saved.refundedCredits || 0);
      setStatus("done");
    } else if (saved.status === "queued" || saved.status === "running") {
      setStatus(saved.status);
      poll(saved.jobId, saved.fileName || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    if (result) {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  function resolveError(code: string, meta?: ErrorPayload | null) {
    const messages = copy.errors as Record<string, string>;
    const template = messages[code] || copy.errors.generic;
    return fill(template, {
      words: meta?.words,
      min: meta?.min ?? 50,
      max: meta?.max ?? REWRITE_PRICING.testMaxWords,
    });
  }

  function chooseFile(next: File | undefined) {
    if (!next) return;
    const ext = extensionOf(next.name);
    if (ext !== "docx" && ext !== "txt") {
      setError(copy.errors.unsupported_file);
      return;
    }
    if (next.size > REWRITER_MAX_BYTES) {
      setError(copy.errors.file_too_large);
      return;
    }
    setError("");
    setFile(next);
    if (status === "error") setStatus("idle");
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    chooseFile(event.target.files?.[0]);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (!busy) chooseFile(event.dataTransfer.files?.[0]);
  }

  function resetAll() {
    if (pollRef.current) clearTimeout(pollRef.current);
    writeSavedRewriter(null);
    setFile(null);
    setSavedFileName(null);
    setStatus("idle");
    setError("");
    setJobId(null);
    setStage(null);
    setStageInfo({});
    setPosition(0);
    setElapsed(0);
    setResult(null);
    setRefundedCredits(0);
    setRetuneBusy(false);
    setRetuneUsed(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function triggerFreeRetune() {
    if (!jobId || busy || retuneBusy || retuneUsed) return;
    setError("");
    setRetuneBusy(true);
    try {
      const response = await fetch(`/api/rewriter/jobs/${jobId}/retune`, {
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as
        | (ErrorPayload & { job_id?: string; position?: number })
        | null;
      if (!response.ok || !payload?.job_id) {
        setError(resolveError(payload?.error || "generic", payload));
        return;
      }
      setRetuneUsed(true);
      setResult(null);
      setRefundedCredits(0);
      setJobId(payload.job_id);
      setStage(null);
      setStageInfo({});
      setPosition(payload.position ?? 0);
      setElapsed(0);
      setStatus("queued");
      startedRef.current = Date.now();
      pollFailCountRef.current = 0;
      const activeName = savedFileName || file?.name || "document.docx";
      writeSavedRewriter({
        jobId: payload.job_id,
        fileName: activeName,
        startedAt: startedRef.current,
        status: "queued",
        elapsed: 0,
        result: null,
        refundedCredits: 0,
        savedAt: Date.now(),
      });
      poll(payload.job_id, activeName);
    } catch {
      setError(copy.errors.detector_unreachable);
    } finally {
      setRetuneBusy(false);
    }
  }

  async function submit() {
    if (busy || !file || !consent) return;

    if (pollRef.current) clearTimeout(pollRef.current);
    setError("");
    setResult(null);
    setJobId(null);
    setStage(null);
    setStageInfo({});
    setPosition(0);
    setElapsed(0);
    setRefundedCredits(0);
    setStatus("uploading");
    startedRef.current = Date.now();

    try {
      const form = new FormData();
      form.append("file", file);

      const response = await fetch("/api/rewriter/jobs", {
        method: "POST",
        body: form,
      });

      const payload = (await response.json().catch(() => null)) as
        | (ErrorPayload & { job_id?: string; position?: number })
        | null;

      if (!response.ok || !payload?.job_id) {
        setStatus("error");
        setError(resolveError(payload?.error || "generic", payload));
        return;
      }

      setJobId(payload.job_id);
      setSavedFileName(file.name);
      setPosition(payload.position ?? 0);
      setStatus("queued");
      pollFailCountRef.current = 0;
      refreshUser().catch(() => {});
      writeSavedRewriter({
        jobId: payload.job_id,
        fileName: file.name,
        startedAt: startedRef.current,
        status: "queued",
        elapsed: 0,
        result: null,
        refundedCredits: 0,
        savedAt: Date.now(),
      });
      poll(payload.job_id, file.name);
    } catch {
      setStatus("error");
      setError(copy.errors.detector_unreachable);
    }
  }

  async function poll(id: string, activeFileName = "") {
    try {
      const response = await fetch(`/api/rewriter/jobs/${id}`, {
        cache: "no-store",
        headers: { accept: "application/json" },
      });
      const payload = (await response.json().catch(() => null)) as
        | (RewriterJob & ErrorPayload)
        | null;

      if (!response.ok || !payload) {
        if (response.status === 404) {
          writeSavedRewriter(null);
          setStatus("error");
          setError(resolveError(payload?.error || "job_not_found", payload));
          return;
        }
        throw new Error(payload?.error || "generic");
      }

      pollFailCountRef.current = 0;
      setStage(payload.stage ?? null);
      setStageInfo(payload.stage_info ?? {});
      setPosition(payload.position ?? 0);

      if (payload.status === "done" && payload.result) {
        const finalElapsed = Math.round(payload.elapsed || 0);
        const refund = Number(payload.guarantee_refund ?? 0);
        setResult(payload.result);
        setRefundedCredits(refund);
        setElapsed(finalElapsed);
        setStatus("done");
        if (refund > 0) refreshUser().catch(() => {});
        writeSavedRewriter({
          jobId: id,
          fileName: activeFileName || savedFileName || "",
          startedAt: startedRef.current,
          status: "done",
          elapsed: finalElapsed,
          result: payload.result,
          refundedCredits: refund,
          savedAt: Date.now(),
        });
        return;
      }

      if (payload.status === "error") {
        writeSavedRewriter(null);
        setStatus("error");
        setError(resolveError(payload.error || "rewrite_failed", payload));
        return;
      }

      if (Date.now() - startedRef.current > 25 * 60_000) {
        writeSavedRewriter(null);
        setStatus("error");
        setError(copy.errors.rewrite_failed);
        return;
      }

      const nextStatus = payload.status === "queued" ? "queued" : "running";
      setStatus(nextStatus);
      writeSavedRewriter({
        jobId: id,
        fileName: activeFileName || savedFileName || "",
        startedAt: startedRef.current,
        status: nextStatus,
        elapsed: Math.round(payload.elapsed || 0),
        result: null,
        refundedCredits: 0,
        savedAt: Date.now(),
      });
      pollRef.current = setTimeout(() => poll(id, activeFileName), 3000);
    } catch {
      pollFailCountRef.current += 1;
      if (pollFailCountRef.current <= 10) {
        pollRef.current = setTimeout(
          () => poll(id, activeFileName),
          Math.min(12000, 2500 * pollFailCountRef.current)
        );
        return;
      }
      setStatus("error");
      setError(copy.errors.detector_unreachable);
    }
  }

  const outcome = result ? rewriterOutcome(result) : null;
  const activeStageIdx = stageIndex(stage);
  const isWorkspace = Boolean(user);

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
                <RewriteSparkIcon className="h-[18px] w-[18px]" />
              </span>
              <h1 className="truncate text-base font-semibold tracking-tight text-foreground">
                {locale === "zh" ? "自動降 AI 改寫" : "Auto Rewriter"}
              </h1>
              <span className="hidden rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 sm:inline-flex">
                {locale === "zh"
                  ? "5 點 / 篇 · 未達 <20% 自動退點"
                  : "5 cr / paper · Auto-refund protected"}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowGuide((prev) => !prev)}
              className="h-8 gap-1.5 rounded-full px-3 text-xs text-muted-foreground hover:text-foreground"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "zh" ? "流程與規則" : "How it works"}</span>
            </Button>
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
                {locale === "zh" ? "開始自動降 AI 改寫" : "New automated rewrite"}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {locale === "zh"
                  ? "上傳英文草稿（DOCX / TXT），原樣保留數字、APA 引用與 Word 排版；未達 <20% 自動退點。"
                  : "Upload an English draft (DOCX / TXT). Numbers, citations, and Word layout stay intact with unmet-target auto-refund."}
              </p>
            </div>
            {showGuide ? (
            <div className="mb-5 grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-foreground">
                  {copy.flow.title}
                </p>
                <ol className="mt-3 space-y-2.5 border-t border-border pt-3">
                  {copy.flow.steps.map((step, index) => (
                    <li key={step.title} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-semibold tabular-nums text-foreground">
                        0{index + 1}
                      </span>
                      <div>
                        <p className="text-xs font-medium text-foreground">
                          {step.title}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-border/70 bg-muted/30 p-4">
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    {copy.flow.guardsTitle}
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-muted-foreground">
                    {copy.flow.guards.map((guard) => (
                      <li key={guard} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{guard}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <EngineStatusBar mode="rewriter" />
              </div>
            </div>
            ) : null}
          </>
        ) : (
          <>
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex flex-wrap items-center justify-center gap-2">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
                  {copy.page.eyebrow}
                </p>
                <span className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                  {copy.page.badge}
                </span>
              </div>
              <h1 className="mt-3 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-foreground sm:text-5xl md:text-6xl">
                {copy.page.title}
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
                {copy.page.description}
              </p>
              <EngineStatusBar mode="rewriter" />
            </div>

            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {locale === "zh"
                  ? "防浪費點數提示：請上傳英文論文本體（DOCX / TXT，50–1,200 字）；標題、表格與參考文獻會自動跳過不改。若後端報錯，扣除的點數將自動全額退回。"
                  : "Tip to save credits: upload your English draft body (DOCX / TXT, 50–1,200 words). Headings, tables, and references are skipped automatically, and any failed run is refunded in full."}
              </span>
            </div>
          </>
        )}

        <div
          className={cn(
            isWorkspace
              ? "grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]"
              : "mt-12 grid gap-5 lg:grid-cols-[1.18fr_0.82fr]"
          )}
        >
          <Card className="min-w-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-5 py-4 dark:border-white/[0.06] sm:px-6">
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                {copy.form.title}
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <PrivacyShieldIcon className="h-3.5 w-3.5" />
                {copy.form.testNote}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              {billingEnforced && !user ? (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs">
                  <span className="text-muted-foreground">
                    {locale === "zh"
                      ? "尚未登入 · 登入後即可使用自動改寫並享有未達標退點保障"
                      : "Sign in to run automated rewrites with unmet-target refund protection"}
                  </span>
                  <Link
                    href="/billing"
                    className="font-medium text-primary hover:underline"
                  >
                    {locale === "zh" ? "立即登入 →" : "Sign in →"}
                  </Link>
                </div>
              ) : null}

              <input
                ref={inputRef}
                type="file"
                accept={REWRITER_ACCEPT}
                onChange={onFileChange}
                disabled={busy}
                className="sr-only"
              />

              {!file ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => !busy && inputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (!busy && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      inputRef.current?.click();
                    }
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    if (!busy) setIsDragging(true);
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
                  <UploadDocumentArt variant="rewrite" />
                  <p className="mt-3 text-sm font-semibold tracking-tight text-foreground">
                    {isDragging
                      ? locale === "zh"
                        ? "放開即可上傳檔案"
                        : "Drop to upload"
                      : copy.form.dropTitle}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {locale === "zh"
                      ? `點擊任意處選擇或拖曳檔案 · 支援 DOCX / TXT（50–${REWRITE_PRICING.testMaxWords.toLocaleString()} 字）`
                      : `Click anywhere or drag & drop · DOCX / TXT (50–${REWRITE_PRICING.testMaxWords.toLocaleString()} words)`}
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
                      {locale === "zh"
                        ? "標題、表格與參考文獻將自動跳過"
                        : "Headings, tables & references skipped automatically"}
                    </p>
                  </div>
                  {!busy ? (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => inputRef.current?.click()}
                        className="h-8 rounded-full px-3 text-xs"
                      >
                        {locale === "zh" ? "更換" : "Replace"}
                      </Button>
                      <button
                        type="button"
                        aria-label={copy.form.remove}
                        title={copy.form.remove}
                        onClick={() => {
                          setFile(null);
                          if (inputRef.current) inputRef.current.value = "";
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                </div>
              )}

              <label className="mt-4 flex cursor-pointer items-start gap-2.5 px-1 text-xs leading-relaxed text-muted-foreground">
                <input
                  type="checkbox"
                  checked={consent}
                  disabled={busy}
                  onChange={(event) => setConsent(event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-primary"
                />
                <span>
                  <span className="text-foreground/90">{copy.form.consent}</span>{" "}
                  <span>
                    {copy.form.consentLinks}{" "}
                    <Link
                      href="/terms"
                      className="underline underline-offset-4 hover:text-foreground"
                    >
                      {copy.form.terms}
                    </Link>{" "}
                    {copy.form.and}{" "}
                    <Link
                      href="/privacy"
                      className="underline underline-offset-4 hover:text-foreground"
                    >
                      {copy.form.privacy}
                    </Link>
                    。
                  </span>
                </span>
              </label>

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

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  onClick={submit}
                  disabled={busy || !file || !consent}
                  className="rounded-full"
                >
                  {busy && !isWorkspace ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  )}
                  {status === "uploading"
                    ? copy.form.submitting
                    : busy
                      ? copy.progress.title
                      : user && billingEnforced
                        ? `${copy.form.submit} · ${locale === "zh" ? "5 點" : "5 cr"}`
                        : copy.form.submit}
                </Button>
                {busy && !isWorkspace ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.progress.elapsed} {elapsed} {copy.progress.seconds}
                  </span>
                ) : null}
              </div>

              {busy && !isWorkspace ? (
                <div className="mt-6 rounded-xl border border-primary/15 bg-primary/[0.03] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <Loader2
                        className="h-4 w-4 animate-spin text-primary"
                        aria-hidden="true"
                      />
                      <span>
                        {status === "queued"
                          ? position > 0
                            ? `${copy.progress.queued} · ${fill(copy.progress.queuedBehind, { n: position })}`
                            : copy.progress.queued
                          : stage && stage in copy.progress.stages
                            ? copy.progress.stages[stage as RewriterStage]
                            : copy.progress.starting}
                      </span>
                    </div>
                    {stage === "rewriting" &&
                    stageInfo.step &&
                    stageInfo.total ? (
                      <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-primary">
                        {fill(copy.progress.round, {
                          step: stageInfo.step,
                          total: stageInfo.total,
                        })}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {copy.progress.eta}
                  </p>

                  <ol className="mt-4 space-y-2.5">
                    {REWRITER_STAGES.map((item, idx) => {
                      const done = activeStageIdx > idx;
                      const current =
                        status === "running" && activeStageIdx === idx;
                      return (
                        <li
                          key={item}
                          className="flex items-center gap-2.5 text-xs"
                        >
                          <span
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                              done
                                ? "border-primary bg-primary text-primary-foreground"
                                : current
                                  ? "border-primary bg-primary/10 text-primary"
                                  : "border-border bg-background text-muted-foreground"
                            )}
                          >
                            {done ? (
                              <Check className="h-3 w-3" aria-hidden="true" />
                            ) : current ? (
                              <Loader2
                                className="h-3 w-3 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              idx + 1
                            )}
                          </span>
                          <span
                            className={cn(
                              done || current
                                ? "font-medium text-foreground"
                                : "text-muted-foreground"
                            )}
                          >
                            {copy.progress.stages[item]}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ) : null}
            </div>
          </Card>

          {isWorkspace ? (
            <aside className="space-y-4 lg:sticky lg:top-20">
              {/* Card 1: Live 5-Stage Progress when running, or Pre-flight Summary when idle */}
              {busy ? (
                <Card className="border-primary/25 bg-primary/[0.03] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin text-primary"
                        aria-hidden="true"
                      />
                      <span>
                        {status === "queued"
                          ? position > 0
                            ? `${copy.progress.queued} · ${fill(copy.progress.queuedBehind, { n: position })}`
                            : copy.progress.queued
                          : stage && stage in copy.progress.stages
                            ? copy.progress.stages[stage as RewriterStage]
                            : copy.progress.starting}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      {elapsed}s
                    </span>
                  </div>

                  {stage === "rewriting" &&
                  stageInfo.step &&
                  stageInfo.total ? (
                    <span className="mt-2 inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-primary">
                      {fill(copy.progress.round, {
                        step: stageInfo.step,
                        total: stageInfo.total,
                      })}
                    </span>
                  ) : null}

                  <p className="mt-2 text-[11px] text-muted-foreground">
                    {copy.progress.eta}
                  </p>

                  <ol className="mt-4 space-y-2.5 border-t border-border/60 pt-4 dark:border-white/[0.06]">
                    {REWRITER_STAGES.map((item, idx) => {
                      const done = activeStageIdx > idx;
                      const current =
                        status === "running" && activeStageIdx === idx;
                      return (
                        <li
                          key={item}
                          className="flex items-center gap-2.5 text-xs"
                        >
                          <span
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                              done
                                ? "border-primary bg-primary text-primary-foreground"
                                : current
                                  ? "border-primary bg-primary/10 text-primary"
                                  : "border-border bg-background text-muted-foreground"
                            )}
                          >
                            {done ? (
                              <Check className="h-3 w-3" aria-hidden="true" />
                            ) : current ? (
                              <Loader2
                                className="h-3 w-3 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              idx + 1
                            )}
                          </span>
                          <span
                            className={cn(
                              done || current
                                ? "font-medium text-foreground"
                                : "text-muted-foreground"
                            )}
                          >
                            {copy.progress.stages[item]}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </Card>
              ) : (
                <Card className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {locale === "zh" ? "改寫準備狀態" : "Rewrite Summary"}
                    </h3>
                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                      {locale === "zh" ? "免費重試保障" : "Free Re-Tune"}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-3 text-xs">
                    <li className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                          file
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-foreground">
                          {file
                            ? file.name
                            : locale === "zh"
                              ? "等待上傳 DOCX / TXT"
                              : "Waiting for DOCX / TXT"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {file
                            ? `${formatBytes(file.size)} · ${locale === "zh" ? "準備就緒" : "Ready"}`
                            : locale === "zh"
                              ? `單次支援 50–${REWRITE_PRICING.testMaxWords.toLocaleString()} 字`
                              : `50–${REWRITE_PRICING.testMaxWords.toLocaleString()} words per run`}
                        </p>
                      </div>
                    </li>

                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-foreground">
                          {locale === "zh"
                            ? "一口價 5 點 · 同稿免費重試"
                            : "Flat 5 credits · Free Re-Tune"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {locale === "zh"
                            ? "若改後仍未達 <20%，可免費深度重試同稿 1 次（0 點）"
                            : "1 free deep re-tune on the same draft if <20% is not met"}
                        </p>
                      </div>
                    </li>
                  </ul>
                </Card>
              )}

              {/* Card 2: Active Academic Guardrails + Engine Status */}
              <Card className="p-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {copy.flow.guardsTitle}
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-muted-foreground">
                  {copy.flow.guards.map((guard) => (
                    <li key={guard} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{guard}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 space-y-3 border-t border-border/70 pt-3.5 dark:border-white/[0.06]">
                  <EngineStatusBar mode="rewriter" />
                  <Link
                    href="/detector"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    {locale === "zh"
                      ? "還沒預檢？先用 1 點 AI 風險預檢"
                      : "Haven't scanned yet? Run 1-cr Pre-screen"}
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            </aside>
          ) : (
            <div className="flex flex-col gap-4">
              <Card className="p-5 shadow-none sm:p-6">
                <h2 className="text-sm font-medium text-foreground">
                  {copy.flow.title}
                </h2>
                <ol className="mt-4 space-y-3.5 border-t border-border pt-4">
                  {copy.flow.steps.map((step, index) => (
                    <li key={step.title} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] font-semibold tabular-nums text-foreground">
                        0{index + 1}
                      </span>
                      <div>
                        <p className="text-xs font-medium text-foreground">
                          {step.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>

              <Card className="border-primary/15 bg-primary/[0.04] p-5 shadow-none sm:p-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-foreground">
                      {copy.flow.guardsTitle}
                    </p>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-muted-foreground">
                      {copy.flow.guards.map((guard) => (
                        <li key={guard} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <span>{guard}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>

        {result && outcome ? (
          <div ref={resultRef} className="mt-10 scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
                  02 — RESULT
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {copy.result.title}
                </h2>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.result.elapsed} {elapsed} {copy.progress.seconds}
              </p>
            </div>

            <div
              className={cn(
                "mt-4 flex items-start gap-3 rounded-xl border px-4 py-3.5",
                outcome === "safe" || outcome === "already_safe"
                  ? "border-primary/20 bg-primary/5"
                  : outcome === "target"
                    ? "border-border bg-muted/40"
                    : "border-destructive/20 bg-destructive/5"
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-semibold",
                  outcome === "safe" || outcome === "already_safe"
                    ? "bg-primary text-primary-foreground"
                    : outcome === "target"
                      ? "bg-foreground text-background"
                      : "bg-destructive text-destructive-foreground"
                )}
              >
                {outcome === "safe" || outcome === "already_safe" ? (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                ) : outcome === "target" ? (
                  "~"
                ) : (
                  "!"
                )}
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {copy.result.outcome[outcome].title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {copy.result.outcome[outcome].body}
                </p>
                {refundedCredits > 0 ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {outcome === "already_safe"
                      ? locale === "zh"
                        ? `無須改寫退點：原稿已在安全線內，系統已退回 ${refundedCredits} 點（僅收 1 點預檢費）。`
                        : `Already safe: ${refundedCredits} credits refunded (1 credit pre-screen fee only).`
                      : locale === "zh"
                        ? `系統異常已自動退回 ${refundedCredits} 點至你的錢包。`
                        : `${refundedCredits} credits were automatically refunded due to a system error.`}
                  </p>
                ) : null}
                {outcome === "partial" && !retuneUsed && jobId ? (
                  <div className="mt-3">
                    <Button
                      type="button"
                      size="sm"
                      disabled={retuneBusy}
                      onClick={triggerFreeRetune}
                      className="rounded-full"
                    >
                      {retuneBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {locale === "zh"
                        ? "免費深度重試一次（0 點）"
                        : "Run 1 Free Deep Re-Tune (0 credits)"}
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <Card className="p-5 shadow-none">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    {copy.result.metrics.lt20}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {copy.result.metrics.lt20Hint}
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-2.5 tabular-nums">
                  <span className="text-sm text-muted-foreground">
                    {percent(result.before?.p_turnitin_lt20)}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span className="text-3xl font-semibold tracking-tight text-foreground">
                    {percent(result.after.p_turnitin_lt20)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {copy.result.metrics.before} → {copy.result.metrics.after}
                </p>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${Math.max(
                        (result.after.p_turnitin_lt20 ?? 0) > 0 ? 2 : 0,
                        Math.min(100, (result.after.p_turnitin_lt20 ?? 0) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </Card>

              <Card className="p-5 shadow-none">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    {copy.result.metrics.tail}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {copy.result.metrics.tailHint}
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-2.5 tabular-nums">
                  <span className="text-sm text-muted-foreground">
                    {formatTail(result.before?.raw_p90)}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span className="text-3xl font-semibold tracking-tight text-foreground">
                    {formatTail(result.after.raw_p90)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {copy.result.metrics.before} → {copy.result.metrics.after}
                </p>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      (result.after.raw_p90 ?? 100) < 25
                        ? "bg-primary"
                        : "bg-destructive"
                    )}
                    style={{
                      width: `${Math.max(
                        (result.after.raw_p90 ?? 0) > 0 ? 2 : 0,
                        Math.min(100, result.after.raw_p90 ?? 0)
                      )}%`,
                    }}
                  />
                </div>
              </Card>
            </div>

            <Card className="mt-4 p-5 shadow-none sm:p-6">
              <h3 className="text-sm font-medium text-foreground">
                {copy.result.checks.title}
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div className="rounded-lg border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">
                    {copy.result.checks.facts}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-xs font-medium",
                      (result.facts_altered ?? 0) === 0
                        ? "text-primary"
                        : "text-destructive"
                    )}
                  >
                    {(result.facts_altered ?? 0) === 0
                      ? copy.result.checks.factsOk
                      : fill(copy.result.checks.factsBad, {
                          n: result.facts_altered,
                        })}
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">
                    {copy.result.checks.citations}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-xs font-medium",
                      result.citations_ok !== false
                        ? "text-primary"
                        : "text-destructive"
                    )}
                  >
                    {result.citations_ok !== false
                      ? copy.result.checks.citationsOk
                      : copy.result.checks.citationsBad}
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">
                    {copy.result.checks.format}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-xs font-medium",
                      result.format_ok !== false
                        ? "text-primary"
                        : "text-destructive"
                    )}
                  >
                    {result.format_ok !== false
                      ? copy.result.checks.formatOk
                      : copy.result.checks.formatBad}
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">
                    {copy.result.checks.length}
                  </p>
                  <p className="mt-1 text-xs font-medium tabular-nums text-foreground">
                    {fill(copy.result.checks.lengthValue, {
                      before: result.words_before ?? "—",
                      after: result.words_after ?? "—",
                    })}
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">
                    {copy.result.checks.changed}
                  </p>
                  <p className="mt-1 text-xs font-medium tabular-nums text-foreground">
                    {fill(copy.result.checks.changedValue, {
                      changed: result.paragraphs_changed ?? 0,
                      total: result.paragraphs_total ?? 0,
                    })}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="mt-4 flex flex-col items-start justify-between gap-4 border-primary/15 bg-primary/[0.04] p-5 shadow-none sm:flex-row sm:items-center sm:p-6">
              <div className="flex flex-wrap items-center gap-3">
                {jobId ? (
                  <Button asChild className="rounded-full">
                    <a href={`/api/rewriter/jobs/${jobId}/download`} download>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      {copy.result.download}
                    </a>
                  </Button>
                ) : null}
                <Button asChild variant="outline" className="rounded-full">
                  <Link href="/detector">
                    {copy.result.recheck}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetAll}
                className="rounded-full text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.result.again}
              </Button>
            </Card>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              {copy.result.disclaimer}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
