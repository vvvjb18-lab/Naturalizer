"use client";

import { BentoSpecs } from "@/components/showcase/bento-specs";
import { CalibrationLab } from "@/components/showcase/calibration-lab";
import { DiffInspector } from "@/components/showcase/diff-inspector";
import { EnginePipeline } from "@/components/showcase/engine-pipeline";
import { HeroStage } from "@/components/showcase/hero-stage";

export function ShowcaseClient() {
  return (
    <div className="bg-background text-foreground">
      <HeroStage />
      <CalibrationLab />
      <DiffInspector />
      <EnginePipeline />
      <BentoSpecs />
    </div>
  );
}
