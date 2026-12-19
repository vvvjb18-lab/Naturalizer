"use client";

import { useId } from "react";

import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
}

/**
 * Bespoke Apple-squircle brand emblem with cobalt-to-indigo gradient,
 * subtle top specular highlight, stylized "N" ribbon, and Gemini-inspired 4-point spark.
 */
export function NaturalizerLogoMark({ className }: IconProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("h-7 w-7 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={`${id}-bg`}
          x1="4"
          y1="2"
          x2="29"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2B7FFF" />
          <stop offset="55%" stopColor="#1668F3" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <linearGradient
          id={`${id}-rim`}
          x1="16"
          y1="1"
          x2="16"
          y2="31"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
        </linearGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8.5"
        fill={`url(#${id}-bg)`}
      />
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="8"
        stroke={`url(#${id}-rim)`}
        strokeWidth="1"
      />
      {/* Stylized N ribbon */}
      <path
        d="M9.5 22.5V10.8C9.5 10.1 10.35 9.75 10.82 10.27L19.18 19.73C19.65 20.25 20.5 19.9 20.5 19.2V9.5"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Precision 4-point spark */}
      <path
        d="M23.5 6.8L24.2 8.7L26.1 9.4L24.2 10.1L23.5 12L22.8 10.1L20.9 9.4L22.8 8.7L23.5 6.8Z"
        fill="#A5F3FC"
      />
    </svg>
  );
}

/**
 * Duotone Studio Home (Bento Grid) icon for sidebar navigation.
 */
export function StudioHomeIcon({ className }: IconProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={`${id}-h`}
          x1="3"
          y1="3"
          x2="21"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1668F3" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      <rect
        x="3.5"
        y="3.5"
        width="7.5"
        height="8.5"
        rx="2.2"
        fill={`url(#${id}-h)`}
        fillOpacity="0.18"
        stroke={`url(#${id}-h)`}
        strokeWidth="1.45"
      />
      <rect
        x="13"
        y="3.5"
        width="7.5"
        height="5.5"
        rx="2.2"
        fill={`url(#${id}-h)`}
        fillOpacity="0.1"
        stroke={`url(#${id}-h)`}
        strokeWidth="1.45"
      />
      <rect
        x="13"
        y="11"
        width="7.5"
        height="9.5"
        rx="2.2"
        fill={`url(#${id}-h)`}
        fillOpacity="0.18"
        stroke={`url(#${id}-h)`}
        strokeWidth="1.45"
      />
      <rect
        x="3.5"
        y="14"
        width="7.5"
        height="6.5"
        rx="2.2"
        fill={`url(#${id}-h)`}
        fillOpacity="0.1"
        stroke={`url(#${id}-h)`}
        strokeWidth="1.45"
      />
    </svg>
  );
}

/**
 * Duotone AI Pre-screen icon: translucent document silhouette + corner viewfinder brackets + scan beam.
 */
export function DetectScanIcon({ className }: IconProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={`${id}-g`}
          x1="3"
          y1="3"
          x2="21"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1668F3" />
          <stop offset="100%" stopColor="#0CAADC" />
        </linearGradient>
      </defs>
      {/* Translucent document body */}
      <rect
        x="6"
        y="4.5"
        width="12"
        height="15"
        rx="2.5"
        fill={`url(#${id}-g)`}
        fillOpacity="0.16"
        stroke={`url(#${id}-g)`}
        strokeWidth="1.4"
      />
      {/* Corner brackets */}
      <path
        d="M3.5 7V5.5C3.5 4.4 4.4 3.5 5.5 3.5H7M17 3.5H18.5C19.6 3.5 20.5 4.4 20.5 5.5V7M20.5 17V18.5C20.5 19.6 19.6 20.5 18.5 20.5H17M7 20.5H5.5C4.4 20.5 3.5 19.6 3.5 18.5V17"
        stroke={`url(#${id}-g)`}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Subtle text bars */}
      <path
        d="M9 8.75H15M9 15.25H13"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Active scan beam */}
      <path
        d="M4.5 12H19.5"
        stroke={`url(#${id}-g)`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Duotone Auto Rewriter icon: layered prose lines + Gemini/Apple Intelligence 4-point spark.
 */
export function RewriteSparkIcon({ className }: IconProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={`${id}-g`}
          x1="4"
          y1="4"
          x2="20"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1668F3" />
          <stop offset="55%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#0CAADC" />
        </linearGradient>
      </defs>
      {/* Backplate */}
      <rect
        x="3.5"
        y="4.5"
        width="13.5"
        height="15"
        rx="3"
        fill={`url(#${id}-g)`}
        fillOpacity="0.14"
        stroke={`url(#${id}-g)`}
        strokeWidth="1.4"
      />
      {/* Refined text lines */}
      <path
        d="M6.8 9.2H12.5M6.8 12.2H11.2M6.8 15.2H10"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      {/* Primary 4-point AI spark */}
      <path
        d="M17.2 7.5L18.35 11.15L22 12.3L18.35 13.45L17.2 17.1L16.05 13.45L12.4 12.3L16.05 11.15L17.2 7.5Z"
        fill={`url(#${id}-g)`}
      />
      {/* Secondary micro-spark */}
      <path
        d="M19.8 4.2L20.25 5.45L21.5 5.9L20.25 6.35L19.8 7.6L19.35 6.35L18.1 5.9L19.35 5.45L19.8 4.2Z"
        fill="#0CAADC"
      />
    </svg>
  );
}

/**
 * Faceted amber-gold credit gem icon replacing generic outline Coins.
 */
export function CreditGemIcon({ className }: IconProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={`${id}-top`}
          x1="5"
          y1="4"
          x2="19"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <path
        d="M7.2 4.5H16.8L21 9.8L12 20L3 9.8L7.2 4.5Z"
        fill={`url(#${id}-top)`}
        fillOpacity="0.2"
        stroke={`url(#${id}-top)`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M7.2 4.5L9.2 9.8L12 20L14.8 9.8L16.8 4.5"
        stroke={`url(#${id}-top)`}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M3 9.8H21"
        stroke={`url(#${id}-top)`}
        strokeWidth="1.35"
      />
    </svg>
  );
}

/**
 * Duotone Zero-Repo privacy shield icon.
 */
export function PrivacyShieldIcon({ className }: IconProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={`${id}-s`}
          x1="5"
          y1="3"
          x2="19"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#0CAADC" />
        </linearGradient>
      </defs>
      <path
        d="M12 3.2L19 6.2V11.6C19 16.05 16.05 19.65 12 21C7.95 19.65 5 16.05 5 11.6V6.2L12 3.2Z"
        fill={`url(#${id}-s)`}
        fillOpacity="0.16"
        stroke={`url(#${id}-s)`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 12.1L11.1 14L15 10.1"
        stroke={`url(#${id}-s)`}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Duotone Account & History icon for sidebar navigation.
 */
export function AccountHistoryIcon({ className }: IconProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={`${id}-a`}
          x1="4"
          y1="4"
          x2="20"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#1668F3" />
        </linearGradient>
      </defs>
      <circle
        cx="12"
        cy="8.5"
        r="3.5"
        fill={`url(#${id}-a)`}
        fillOpacity="0.18"
        stroke={`url(#${id}-a)`}
        strokeWidth="1.5"
      />
      <path
        d="M5.2 19.2C6.1 16.1 8.8 14.5 12 14.5C15.2 14.5 17.9 16.1 18.8 19.2"
        fill={`url(#${id}-a)`}
        fillOpacity="0.12"
        stroke={`url(#${id}-a)`}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Duotone Credits / Billing card icon for sidebar navigation.
 */
export function WalletBillingIcon({ className }: IconProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id={`${id}-w`}
          x1="3"
          y1="5"
          x2="21"
          y2="19"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#1668F3" />
        </linearGradient>
      </defs>
      <rect
        x="3.5"
        y="5.5"
        width="17"
        height="13"
        rx="3"
        fill={`url(#${id}-w)`}
        fillOpacity="0.15"
        stroke={`url(#${id}-w)`}
        strokeWidth="1.5"
      />
      <path
        d="M3.5 10H20.5"
        stroke={`url(#${id}-w)`}
        strokeWidth="1.4"
      />
      <rect
        x="14.5"
        y="13"
        width="3.2"
        height="2.2"
        rx="0.8"
        fill={`url(#${id}-w)`}
      />
    </svg>
  );
}

/**
 * Apple / NotebookLM-inspired layered document upload illustration.
 * Replaces hollow dashed dropzone icons with tactile depth and subtle accent lighting.
 */
export function UploadDocumentArt({
  variant = "detect",
  className,
}: {
  variant?: "detect" | "rewrite";
  className?: string;
}) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 180 112"
      fill="none"
      aria-hidden="true"
      className={cn(
        "h-24 w-40 transition-transform duration-300 ease-out group-hover:-translate-y-1",
        className
      )}
    >
      <defs>
        <linearGradient
          id={`${id}-glow`}
          x1="36"
          y1="14"
          x2="144"
          y2="98"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1668F3" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#6366F1" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0CAADC" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient
          id={`${id}-beam`}
          x1="46"
          y1="58"
          x2="134"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0CAADC" stopOpacity="0" />
          <stop offset="50%" stopColor="#1668F3" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={`${id}-spark`}
          x1="120"
          y1="12"
          x2="146"
          y2="38"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1668F3" />
          <stop offset="55%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#0CAADC" />
        </linearGradient>
      </defs>

      {/* Soft ambient halo */}
      <ellipse cx="90" cy="60" rx="64" ry="38" fill={`url(#${id}-glow)`} />

      {/* Left tilted back card */}
      <g transform="rotate(-8 62 60)">
        <rect
          x="36"
          y="26"
          width="54"
          height="68"
          rx="10"
          className="fill-card stroke-border"
          strokeWidth="1.2"
          fillOpacity="0.85"
        />
        <rect
          x="46"
          y="40"
          width="26"
          height="4"
          rx="2"
          className="fill-muted-foreground/20"
        />
        <rect
          x="46"
          y="50"
          width="34"
          height="4"
          rx="2"
          className="fill-muted-foreground/15"
        />
      </g>

      {/* Right tilted back card */}
      <g transform="rotate(8 118 60)">
        <rect
          x="90"
          y="26"
          width="54"
          height="68"
          rx="10"
          className="fill-card stroke-border"
          strokeWidth="1.2"
          fillOpacity="0.85"
        />
        <rect
          x="100"
          y="40"
          width="28"
          height="4"
          rx="2"
          className="fill-muted-foreground/20"
        />
        <rect
          x="100"
          y="50"
          width="34"
          height="4"
          rx="2"
          className="fill-muted-foreground/15"
        />
      </g>

      {/* Center focal document card */}
      <rect
        x="56"
        y="16"
        width="68"
        height="82"
        rx="12"
        className="fill-card stroke-border"
        strokeWidth="1.35"
      />
      {/* Top document header bar */}
      <rect
        x="68"
        y="30"
        width="26"
        height="5"
        rx="2.5"
        fill={`url(#${id}-spark)`}
        fillOpacity="0.85"
      />
      <rect
        x="68"
        y="42"
        width="44"
        height="4.5"
        rx="2.25"
        className="fill-muted-foreground/25"
      />
      {/* Highlighted sentence line */}
      <rect
        x="68"
        y="53"
        width="40"
        height="7"
        rx="3.5"
        fill="#1668F3"
        fillOpacity="0.14"
      />
      <rect
        x="71"
        y="55.25"
        width="30"
        height="2.5"
        rx="1.25"
        fill="#1668F3"
        fillOpacity="0.7"
      />
      <rect
        x="68"
        y="66"
        width="44"
        height="4.5"
        rx="2.25"
        className="fill-muted-foreground/20"
      />
      <rect
        x="68"
        y="76"
        width="31"
        height="4.5"
        rx="2.25"
        className="fill-muted-foreground/15"
      />

      {variant === "detect" ? (
        <>
          {/* Optical scan beam across document */}
          <rect
            x="44"
            y="55.5"
            width="92"
            height="2.4"
            rx="1.2"
            fill={`url(#${id}-beam)`}
          />
          {/* Corner focus marks */}
          <path
            d="M49 24V18C49 15.8 50.8 14 53 14H59M121 14H127C129.2 14 131 15.8 131 18V24M131 88V94C131 96.2 129.2 98 127 98H121M59 98H53C50.8 98 49 96.2 49 94V88"
            stroke="#1668F3"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          {/* Gemini-inspired 4-point primary spark + micro spark */}
          <path
            d="M128 12L130.6 19.4L138 22L130.6 24.6L128 32L125.4 24.6L118 22L125.4 19.4L128 12Z"
            fill={`url(#${id}-spark)`}
          />
          <path
            d="M140.5 32L141.6 35.1L144.7 36.2L141.6 37.3L140.5 40.4L139.4 37.3L136.3 36.2L139.4 35.1L140.5 32Z"
            fill="#0CAADC"
          />
        </>
      )}
    </svg>
  );
}
