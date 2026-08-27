import { z } from "zod";
import type { ToolManifest } from "../types";

export interface FatigueLifeResult {
  stressAmplitudeMpa: number;
  fatigueStrengthCoefficientMpa: number;
  fatigueStrengthExponent: number;
  reversalsToFailure: number;
  cyclesToFailure: number;
  log10CyclesToFailure: number;
}

export function estimateBasquinFatigueLife(input: {
  stressAmplitudeMpa: number;
  fatigueStrengthCoefficientMpa: number;
  fatigueStrengthExponent: number;
}): FatigueLifeResult {
  if (!Number.isFinite(input.stressAmplitudeMpa) || input.stressAmplitudeMpa <= 0) {
    throw new Error("Stress amplitude must be positive.");
  }

  if (!Number.isFinite(input.fatigueStrengthCoefficientMpa) || input.fatigueStrengthCoefficientMpa <= 0) {
    throw new Error("Fatigue strength coefficient must be positive.");
  }

  if (!Number.isFinite(input.fatigueStrengthExponent) || input.fatigueStrengthExponent >= 0) {
    throw new Error("Fatigue strength exponent must be negative.");
  }

  if (input.stressAmplitudeMpa >= input.fatigueStrengthCoefficientMpa) {
    throw new Error("Stress amplitude must be below the fatigue strength coefficient.");
  }

  const reversalsToFailure =
    (input.stressAmplitudeMpa / input.fatigueStrengthCoefficientMpa) ** (1 / input.fatigueStrengthExponent);
  const cyclesToFailure = reversalsToFailure / 2;

  return {
    stressAmplitudeMpa: input.stressAmplitudeMpa,
    fatigueStrengthCoefficientMpa: input.fatigueStrengthCoefficientMpa,
    fatigueStrengthExponent: input.fatigueStrengthExponent,
    reversalsToFailure,
    cyclesToFailure,
    log10CyclesToFailure: Math.log10(cyclesToFailure),
  };
}

export const fatigueLifeEstimatorTools: ToolManifest = {
  toolKey: "fatigue-life-estimator",
  tags: ["structures", "fatigue", "basquin", "s-n", "life"],
  operations: [
    {
      operation: "estimateBasquinFatigueLife",
      description: "Estimate high-cycle fatigue life with Basquin's stress-life relation.",
      inputSchema: z.object({
        stressAmplitudeMpa: z.number().positive(),
        fatigueStrengthCoefficientMpa: z.number().positive(),
        fatigueStrengthExponent: z.number().negative(),
      }),
      execute: (input) => estimateBasquinFatigueLife(input),
    },
  ],
};
