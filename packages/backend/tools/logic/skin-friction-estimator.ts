import { z } from "zod";
import type { ToolManifest } from "../types";

export interface SkinFrictionEstimateResult {
  reynoldsNumber: number;
  turbulentFraction: number;
  laminarCoefficient: number;
  turbulentCoefficient: number;
  blendedSkinFrictionCoefficient: number;
  wettedAreaM2: number;
  referenceAreaM2: number;
  equivalentDragCoefficient: number;
  skinFrictionDragN: number;
}

const ensurePositive = (value: number, label: string) => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
};

export function estimateSkinFriction(input: {
  reynoldsNumber: number;
  turbulentFraction: number;
  wettedAreaM2: number;
  referenceAreaM2: number;
  dynamicPressurePa: number;
}): SkinFrictionEstimateResult {
  ensurePositive(input.reynoldsNumber, "Reynolds number");
  ensurePositive(input.wettedAreaM2, "Wetted area");
  ensurePositive(input.referenceAreaM2, "Reference area");
  ensurePositive(input.dynamicPressurePa, "Dynamic pressure");

  if (!Number.isFinite(input.turbulentFraction) || input.turbulentFraction < 0 || input.turbulentFraction > 1) {
    throw new Error("Turbulent fraction must be between 0 and 1.");
  }

  const laminarCoefficient = 1.328 / Math.sqrt(input.reynoldsNumber);
  const turbulentCoefficient = 0.074 / input.reynoldsNumber ** 0.2;
  const blendedSkinFrictionCoefficient =
    (1 - input.turbulentFraction) * laminarCoefficient + input.turbulentFraction * turbulentCoefficient;
  const skinFrictionDragN = input.dynamicPressurePa * input.wettedAreaM2 * blendedSkinFrictionCoefficient;

  return {
    reynoldsNumber: input.reynoldsNumber,
    turbulentFraction: input.turbulentFraction,
    laminarCoefficient,
    turbulentCoefficient,
    blendedSkinFrictionCoefficient,
    wettedAreaM2: input.wettedAreaM2,
    referenceAreaM2: input.referenceAreaM2,
    equivalentDragCoefficient: (blendedSkinFrictionCoefficient * input.wettedAreaM2) / input.referenceAreaM2,
    skinFrictionDragN,
  };
}

export const skinFrictionEstimatorTools: ToolManifest = {
  toolKey: "skin-friction-estimator",
  tags: ["aerodynamics", "skin-friction", "flat-plate", "drag", "reynolds"],
  operations: [
    {
      operation: "estimateSkinFriction",
      description: "Estimate flat-plate laminar/turbulent skin-friction coefficient and drag from Reynolds number.",
      inputSchema: z.object({
        reynoldsNumber: z.number().positive(),
        turbulentFraction: z.number().min(0).max(1),
        wettedAreaM2: z.number().positive(),
        referenceAreaM2: z.number().positive(),
        dynamicPressurePa: z.number().positive(),
      }),
      execute: (input) => estimateSkinFriction(input),
    },
  ],
};
