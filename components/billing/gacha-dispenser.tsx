"use client";

import { Loader2, Minus, Plus, Sparkles } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GACHA_CREDIT } from "@/lib/billing/packs";
import { cn } from "@/lib/utils";

interface GachaDispenserProps {
  zh: boolean;
  disabled?: boolean;
  onSpinCheckout: (quantity: number) => Promise<void>;
}

const PRESETS = [1, 2, 3, 5, 10] as const;

const CAPSULE_SEEDS = [
  { cx: 64, cy: 76, r: 12, top: "#2563EB", bot: "#DBEAFE" },
  { cx: 92, cy: 82, r: 13, top: "#10B981", bot: "#D1FAE5" },
  { cx: 118, cy: 75, r: 12, top: "#F59E0B", bot: "#FEF3C7" },
  { cx: 76, cy: 56, r: 11, top: "#0EA5E9", bot: "#E0F2FE" },
  { cx: 105, cy: 58, r: 12, top: "#6366F1", bot: "#E0E7FF" },
  { cx: 90, cy: 40, r: 10, top: "#F59E0B", bot: "#FEF3C7" },
  { cx: 56, cy: 58, r: 10, top: "#3B82F6", bot: "#DBEAFE" },
];

export function GachaDispenser({
  zh,
  disabled = false,
  onSpinCheckout,
}: GachaDispenserProps) {
  const [qty, setQty] = useState<number>(3);
  const [spinning, setSpinning] = useState(false);
  const [jiggleKey, setJiggleKey] = useState(0);

  const totalHkd = qty * GACHA_CREDIT.unitPriceHkd;
  const visibleCapsules = Math.min(CAPSULE_SEEDS.length, Math.max(3, qty + 1));

  function updateQty(next: number) {
    const clamped = Math.max(
      GACHA_CREDIT.minQty,
      Math.min(GACHA_CREDIT.maxQty, next)
    );
    setQty(clamped);
    setJiggleKey((k) => k + 1);
  }

  async function handleSpin() {
    if (disabled || spinning) return;
    setSpinning(true);
    // Tactile 550ms capsule-dial rotation before opening Stripe Checkout
    await new Promise((r) => setTimeout(r, 550));
    try {
      await onSpinCheckout(qty);
    } finally {
      setSpinning(false);
    }
  }

  const bonusLabel =
    qty >= GACHA_CREDIT.guaranteedBonusQty
      ? zh
        ? "必掉隱藏金蛋 +1 點（15% 機率雙倍 +2 點）"
        : "Guaranteed +1 Golden Capsule (15% chance +2)"
      : qty >= GACHA_CREDIT.surpriseMinQty
        ? zh
          ? "30% 機率掉落幸運金蛋 +1 點"
          : "30% chance for +1 Lucky Golden Capsule"
        : zh
          ? "疊加至 2 點起解鎖隱藏金蛋彩蛋"
          : "Stack 2+ credits to unlock Golden Capsule bonus";

  return (
    <Card className="relative overflow-hidden border-primary/25 bg-gradient-to-br from-card via-card to-primary/[0.04] p-5 shadow-none dark:to-primary/[0.08] sm:p-6">
      <div className="grid items-center gap-6 md:grid-cols-[176px_minmax(0,1fr)]">
        {/* Interactive Capsule Machine SVG */}
        <div className="mx-auto flex flex-col items-center">
          <div className="relative flex h-[196px] w-[168px] items-center justify-center">
            <svg
              viewBox="0 0 180 210"
              className="h-full w-full select-none drop-shadow-sm"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="gachaGlobe" cx="38%" cy="28%" r="65%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
                  <stop offset="55%" stopColor="#E0ECFF" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.22" />
                </radialGradient>
                <linearGradient id="gachaBody" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
              </defs>

              {/* Top Cap */}
              <rect x="66" y="10" width="48" height="10" rx="5" fill="#1D4ED8" />

              {/* Glass Dome */}
              <circle
                cx="90"
                cy="66"
                r="48"
                fill="url(#gachaGlobe)"
                stroke="#3B82F6"
                strokeOpacity="0.35"
                strokeWidth="2.5"
              />

              {/* Capsules inside dome */}
              <g
                key={jiggleKey}
                className={cn(
                  "origin-center transition-transform duration-300",
                  spinning && "animate-bounce"
                )}
              >
                {CAPSULE_SEEDS.slice(0, visibleCapsules).map((cap, idx) => (
                  <g
                    key={idx}
                    transform={`translate(${cap.cx}, ${cap.cy}) rotate(${(idx * 37 + qty * 19) % 360})`}
                  >
                    <path
                      d={`M -${cap.r} 0 A ${cap.r} ${cap.r} 0 0 1 ${cap.r} 0 Z`}
                      fill={cap.top}
                    />
                    <path
                      d={`M -${cap.r} 0 A ${cap.r} ${cap.r} 0 0 0 ${cap.r} 0 Z`}
                      fill={cap.bot}
                    />
                    <line
                      x1={-cap.r}
                      y1="0"
                      x2={cap.r}
                      y2="0"
                      stroke="#FFFFFF"
                      strokeOpacity="0.7"
                      strokeWidth="1.2"
                    />
                  </g>
                ))}
              </g>

              {/* Specular highlight on glass */}
              <path
                d="M 55 48 A 38 38 0 0 1 82 26"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeOpacity="0.75"
              />

              {/* Machine Collar */}
              <rect x="48" y="108" width="84" height="12" rx="6" fill="#1E40AF" />

              {/* Lower Dispenser Body */}
              <rect
                x="44"
                y="118"
                width="92"
                height="74"
                rx="16"
                fill="url(#gachaBody)"
              />

              {/* Rotary Knob */}
              <g
                style={{
                  transformOrigin: "90px 146px",
                  transform: `rotate(${spinning ? 180 : (qty * 30) % 180}deg)`,
                  transition: "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                }}
              >
                <circle
                  cx="90"
                  cy="146"
                  r="16"
                  fill="#EFF6FF"
                  stroke="#93C5FD"
                  strokeWidth="2"
                />
                <rect x="78" y="143" width="24" height="6" rx="3" fill="#2563EB" />
              </g>

              {/* Dispenser Chute */}
              <rect
                x="68"
                y="168"
                width="44"
                height="18"
                rx="6"
                fill="#0F172A"
                fillOpacity="0.85"
              />

              {/* Dropped capsule when spinning */}
              {spinning ? (
                <g transform="translate(90, 177)">
                  <circle r="7" fill="#F59E0B" />
                  <path d="M -7 0 A 7 7 0 0 0 7 0 Z" fill="#FEF3C7" />
                </g>
              ) : null}

              {/* Base Shadow */}
              <ellipse
                cx="90"
                cy="200"
                rx="46"
                ry="5"
                fill="#0F172A"
                fillOpacity="0.12"
              />
            </svg>
          </div>
          <span className="mt-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
            {zh ? "HK$5 / 轉 · 永久有效" : "HK$5 / credit · Never expires"}
          </span>
        </div>

        {/* Interactive Controls */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {zh ? "單點扭蛋儲值" : "Gacha Credit Dispenser"}
            </span>
            <span className="text-xs text-muted-foreground">
              {zh ? "自由疊加次數 · 試水溫首選" : "Stack any count · Low-friction entry"}
            </span>
          </div>

          <h2 className="mt-2 text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            {zh
              ? "HK$5 單點隨心疊加，轉出額外金蛋驚喜"
              : "HK$5 per credit — stack spins & unlock Golden Capsules"}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {zh
              ? "想先試 1 次預檢（1 點）或剛好補齊 5 點跑改寫？自由疊加數量，支援 AlipayHK、Apple Pay、信用卡即時入帳。"
              : "Need 1 quick scan or topping up to 5 credits for a rewrite? Stack any quantity with AlipayHK, Apple Pay, or Card."}
          </p>

          {/* Quick-stack preset chips */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {PRESETS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => updateQty(n)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-all",
                  qty === n
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-background/80 text-foreground hover:border-primary/40 hover:bg-muted/60"
                )}
              >
                ×{n} · HK${n * GACHA_CREDIT.unitPriceHkd}
                {n === 5 ? (zh ? " (必掉金蛋)" : " (+1 Gold)") : ""}
              </button>
            ))}
          </div>

          {/* Stepper + Spin CTA */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-border bg-background p-1">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={qty <= GACHA_CREDIT.minQty || spinning}
                onClick={() => updateQty(qty - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[68px] text-center text-sm font-semibold tabular-nums text-foreground">
                {qty} {zh ? "點" : "cr"}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={qty >= GACHA_CREDIT.maxQty || spinning}
                onClick={() => updateQty(qty + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <Button
              type="button"
              disabled={disabled || spinning}
              onClick={handleSpin}
              className="h-10 rounded-full px-5 text-xs font-semibold shadow-sm"
            >
              {spinning ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              {spinning
                ? zh
                  ? "扭蛋轉動中…"
                  : "Spinning capsule…"
                : zh
                  ? `轉動扭蛋儲值 · HK$${totalHkd}`
                  : `Spin & Top Up · HK$${totalHkd}`}
            </Button>
          </div>

          {/* Bonus status & subtle value ladder hint */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
            <span
              className={cn(
                "inline-flex items-center gap-1 font-medium",
                qty >= GACHA_CREDIT.guaranteedBonusQty
                  ? "text-amber-600 dark:text-amber-400"
                  : qty >= GACHA_CREDIT.surpriseMinQty
                    ? "text-primary"
                    : "text-muted-foreground"
              )}
            >
              ✦ {bonusLabel}
            </span>
            {qty >= 5 && qty <= 7 ? (
              <span className="text-muted-foreground">
                {zh
                  ? "小貼士：下方「8 點輕量包」僅 HK$28，平均每點只需 HK$3.50。"
                  : "Tip: 8-Credit Mini Pack below is just HK$28 (HK$3.50/cr)."}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
}
