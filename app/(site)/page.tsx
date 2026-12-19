import { ComparisonTable } from "@/components/comparison-table";
import { Cta } from "@/components/cta";
import { DetectorPromo } from "@/components/detector-promo";
import { Faq } from "@/components/faq";
import { Features } from "@/components/features";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { Pricing } from "@/components/pricing";
import { Trust } from "@/components/trust";

/**
 * Landing page composition focused on the two automated services:
 * 1) Automated AI-reduction academic rewriter (/rewriter)
 * 2) Turnitin <20% probability pre-screen (/detector)
 */
export default function HomePage() {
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
