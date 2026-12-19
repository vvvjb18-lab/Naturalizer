import { redirect } from "next/navigation";

import { ComparisonTable } from "@/components/comparison-table";
import { Cta } from "@/components/cta";
import { DetectorPromo } from "@/components/detector-promo";
import { Faq } from "@/components/faq";
import { Features } from "@/components/features";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { Pricing } from "@/components/pricing";
import { Trust } from "@/components/trust";
import { getCurrentUser } from "@/lib/billing/session";

/**
 * Landing page composition focused on the two automated services:
 * 1) Automated AI-reduction academic rewriter (/rewriter)
 * 2) Turnitin <20% probability pre-screen (/detector)
 *
 * Logged-in users are routed directly into the Tool-First App Workspace
 * (/detector) unless they explicitly click "View site" (/?home=1).
 */
export default function HomePage({
  searchParams,
}: {
  searchParams?: { home?: string };
}) {
  if (searchParams?.home !== "1" && getCurrentUser()) {
    redirect("/dashboard");
  }

  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <DetectorPromo />
      <ComparisonTable />
      <Trust />
      <Pricing />
      <Faq />
      <Cta />
    </>
  );
}
