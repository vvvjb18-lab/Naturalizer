"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import { EngineStatusBar } from "@/components/engine-status-bar";
import { useSite } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { copyFor } from "@/lib/detector-copy";
import {
  DETECTOR_ACCEPT,
  DETECTOR_MAX_BYTES,
  detectorBandLabel,
  detectorVerdict,
  extensionOf,
  formatBytes,
  formatProbability,
  type DetectorJob,
  type DetectorResult,
} from "@/lib/detector";
import { cn } from "@/lib/utils";

type Mode = "file" | "text";
type UiStatus = "idle" | "queued" | "running" | "done" | "error";

/**
 * Public detector form. The heavy inference runs on a separate API; this
 * component only submits a small job and polls its status, so Vercel never
 * has to host torch or keep a function alive for the full model run.
 */
export function DetectorClient() {
  const { locale } = useSite();
  const copy = copyFor(locale);

  const [mode, setMode] = useState<Mode>("file");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<UiStatus>("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<DetectorResult | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [busy, setBusy] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedRef = useRef(0);
  const resultRef = useRef<HTMLDivElement>(null);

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
    event.currentTarget.classList.remove("border-primary", "bg-primary/5");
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
        throw new Error(payload?.error || "upstream_error");
      }

      if (payload.status === "done" && payload.result) {
        setResult(payload.result);
        setElapsed(Math.round(payload.elapsed || 0));
        setStatus("done");
        setBusy(false);
        return;
      }

      if (payload.status === "error") {
        throw new Error(payload.error || "upstream_error");
      }

      if (Date.now() - startedRef.current > 180_000) {
        throw new Error("timeout");
      }
      setStatus(payload.status === "queued" ? "queued" : "running");
      pollRef.current = setTimeout(() => poll(jobId), 1200);
    } catch (cause) {
      setBusy(false);
      setStatus("error");
      setError(errorText(cause instanceof Error ? cause.message : "generic"));
    }
  }

  const verdict = result ? detectorVerdict(result) : null;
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

  return (
    <section className="border-b border-border/60 bg-muted/30">
      <div className="mx-auto w-full max-w-6xl px-6 py-16 md:py-24">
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

        <div className="mt-8 grid gap-5 lg:grid-cols-[1.18fr_0.82fr]">
          <Card className="overflow-hidden shadow-none">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
              <div className="inline-flex rounded-lg bg-muted p-1">
                <button
                  type="button"
                  onClick={() => setMode("file")}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    mode === "file"
                      ? "bg-background text-foreground shadow-sm"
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
                    "rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    mode === "text"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  aria-pressed={mode === "text"}
                >
                  {copy.form.textTab}
                </button>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <LockKeyhole className="h-3 w-3" aria-hidden="true" />
                {copy.page.privacyShort}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              {mode === "file" ? (
                <div>
                  <div
                    onDragOver={(event) => {
                      event.preventDefault();
                      event.currentTarget.classList.add(
                        "border-primary",
                        "bg-primary/5"
                      );
                    }}
                    onDragLeave={(event) => {
                      event.currentTarget.classList.remove(
                        "border-primary",
                        "bg-primary/5"
                      );
                    }}
                    onDrop={onDrop}
                    className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background px-6 py-10 text-center transition-colors"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <UploadCloud className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="mt-4 text-sm font-medium text-foreground">
                      {copy.form.dropTitle}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {copy.form.dropSub}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-4 rounded-full"
                      onClick={() => inputRef.current?.click()}
                    >
                      {copy.form.fileTab}
                    </Button>
                    <input
                      ref={inputRef}
                      type="file"
                      accept={DETECTOR_ACCEPT}
                      onChange={onFileChange}
                      className="sr-only"
                    />
                  </div>

                  {file ? (
                    <div className="mt-3 flex items-center gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-foreground text-[10px] font-semibold text-background">
                        {extensionOf(file.name).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatBytes(file.size)}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={copy.form.remove}
                        title={copy.form.remove}
                        onClick={() => {
                          setFile(null);
                          if (inputRef.current) inputRef.current.value = "";
                        }}
                        className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}

                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    {copy.form.fileHint}
                  </p>
                </div>
              ) : (
                <div>
                  <textarea
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    placeholder={copy.form.textPlaceholder}
                    spellCheck={false}
                    className="min-h-[240px] w-full resize-y rounded-xl border border-input bg-background px-4 py-3 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20"
                  />
                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>
                      {text.length.toLocaleString()} {copy.form.chars}
                    </span>
                    <span>300,000</span>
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

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  onClick={submit}
                  disabled={busy}
                  className="rounded-full"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  )}
                  {busy ? copy.form.submitting : copy.form.submit}
                </Button>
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
                          : status === "error"
                            ? "bg-destructive"
                            : "bg-muted-foreground/50"
                    )}
                  />
                  {statusText}
                </span>
                {busy ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock3 className="h-3 w-3" aria-hidden="true" />
                    {copy.form.elapsed} {elapsed}s
                  </span>
                ) : null}
              </div>
            </div>
          </Card>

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
        </div>

        {result ? (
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
                {copy.result.time} {elapsed} {copy.result.seconds}
              </p>
            </div>

            <div
              className={cn(
                "mt-4 flex items-start gap-3 rounded-xl border px-4 py-3.5",
                verdict === "high"
                  ? "border-destructive/20 bg-destructive/5"
                  : verdict === "low"
                    ? "border-primary/15 bg-primary/5"
                    : "border-border bg-muted/40"
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-semibold",
                  verdict === "high"
                    ? "bg-destructive text-destructive-foreground"
                    : "bg-foreground text-background"
                )}
              >
                {verdict === "high" ? "!" : verdict === "low" ? "↓" : "~"}
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {verdict === "high"
                    ? copy.result.verdictHigh
                    : verdict === "low"
                      ? copy.result.verdictLow
                      : copy.result.verdictMid}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {verdict === "high"
                    ? copy.result.verdictHighText
                    : verdict === "low"
                      ? copy.result.verdictLowText
                      : copy.result.verdictMidText}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {[
                {
                  key: "zero",
                  tag: copy.result.zero,
                  sub: copy.result.zeroSub,
                  value: result.p_turnitin_0,
                  desc: copy.result.zeroDesc,
                  color: "bg-primary",
                },
                {
                  key: "low",
                  tag: copy.result.low,
                  sub: copy.result.lowSub,
                  value: result.p_turnitin_lt20,
                  desc: copy.result.lowDesc,
                  color: "bg-blue-600",
                },
                {
                  key: "high",
                  tag: copy.result.high,
                  sub: copy.result.highSub,
                  value: result.p_turnitin_100,
                  desc: copy.result.highDesc,
                  color: "bg-destructive",
                },
              ].map((item) => (
                <Card key={item.key} className="p-5 shadow-none">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      {item.tag}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {item.sub}
                    </span>
                  </div>
                  <p className="mt-4 text-4xl font-semibold tabular-nums tracking-tight text-foreground">
                    {formatProbability(item.value)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {item.desc}
                  </p>
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn("h-full rounded-full", item.color)}
                      style={{
                        width: `${Math.max(
                          item.value > 0 ? 1 : 0,
                          Math.min(100, item.value * 100)
                        )}%`,
                      }}
                    />
                  </div>
                </Card>
              ))}
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="p-4 shadow-none">
                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  {copy.result.midLow}
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                  {formatProbability(result.p_turnitin_1_19)}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {copy.result.midLowNote}
                </p>
              </Card>
              <Card className="p-4 shadow-none">
                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  {copy.result.midHigh}
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                  {formatProbability(result.p_turnitin_20_99)}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {copy.result.midHighNote}
                </p>
              </Card>
              <Card className="p-4 shadow-none">
                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  {copy.result.v2}
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                  {result.v2_score}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {detectorBandLabel(result.v2_band, locale)}
                </p>
              </Card>
              <Card className="p-4 shadow-none">
                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  {copy.result.length}
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                  {result.words.toLocaleString()} {copy.form.chars}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {result.n_sentences.toLocaleString()} {copy.result.sentences}
                </p>
              </Card>
            </div>

            <Card className="mt-4 flex flex-col items-start justify-between gap-4 border-primary/15 bg-primary/[0.04] p-5 shadow-none sm:flex-row sm:items-center sm:p-6">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {copy.result.cta}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {copy.result.ctaBody}
                  </p>
                </div>
              </div>
              <Button asChild className="shrink-0 rounded-full">
                <Link href="/rewriter">
                  {copy.result.ctaButton}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </Card>

            <details className="mt-4 rounded-xl border border-border bg-background px-4 py-3">
              <summary className="cursor-pointer text-xs font-medium text-foreground">
                {copy.result.readMore}
              </summary>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {copy.result.readMoreBody}
              </p>
            </details>
          </div>
        ) : null}
      </div>
    </section>
  );
}
