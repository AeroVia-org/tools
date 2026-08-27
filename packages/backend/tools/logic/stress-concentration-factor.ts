import { z } from "zod";
import type { ToolManifest } from "../types";

export type StressConcentrationFeature = "circular-hole-wide-plate" | "elliptical-hole-wide-plate";

export interface StressConcentrationResult {
  feature: StressConcentrationFeature;
  nominalStressMpa: number;
  stressConcentrationFactor: number;
  peakStressMpa: number;
  stressIncreasePercent: number;
  semiMajorAxisM?: number;
  semiMinorAxisM?: number;
  radiusM?: number;
  aspectRatio?: number;
  validityNote: string;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function calculateStressConcentration(input: {
  feature: StressConcentrationFeature;
  nominalStressMpa: number;
  radiusM?: number;
  semiMajorAxisM?: number;
  semiMinorAxisM?: number;
}): StressConcentrationResult {
  ensureFinite(input.nominalStressMpa, "Nominal stress");

  if (input.nominalStressMpa <= 0) {
    throw new Error("Nominal stress must be positive.");
  }

  if (input.feature === "circular-hole-wide-plate") {
    const radiusM = input.radiusM ?? Number.NaN;
    ensureFinite(radiusM, "Hole radius");

    if (radiusM <= 0) {
      throw new Error("Hole radius must be positive.");
    }

    const stressConcentrationFactor = 3;

    return {
      feature: input.feature,
      nominalStressMpa: input.nominalStressMpa,
      stressConcentrationFactor,
      peakStressMpa: input.nominalStressMpa * stressConcentrationFactor,
      stressIncreasePercent: (stressConcentrationFactor - 1) * 100,
      radiusM,
      aspectRatio: 1,
      validityNote:
        "Kirsch solution for a circular hole in an effectively infinite plate under remote uniaxial tension.",
    };
  }

  const semiMajorAxisM = input.semiMajorAxisM ?? Number.NaN;
  const semiMinorAxisM = input.semiMinorAxisM ?? Number.NaN;
  ensureFinite(semiMajorAxisM, "Semi-major axis");
  ensureFinite(semiMinorAxisM, "Semi-minor axis");

  if (semiMajorAxisM <= 0) {
    throw new Error("Semi-major axis must be positive.");
  }

  if (semiMinorAxisM <= 0) {
    throw new Error("Semi-minor axis must be positive.");
  }

  if (semiMinorAxisM > semiMajorAxisM) {
    throw new Error("Semi-minor axis must not exceed the semi-major axis.");
  }

  const aspectRatio = semiMajorAxisM / semiMinorAxisM;
  const stressConcentrationFactor = 1 + 2 * aspectRatio;

  return {
    feature: input.feature,
    nominalStressMpa: input.nominalStressMpa,
    stressConcentrationFactor,
    peakStressMpa: input.nominalStressMpa * stressConcentrationFactor,
    stressIncreasePercent: (stressConcentrationFactor - 1) * 100,
    semiMajorAxisM,
    semiMinorAxisM,
    aspectRatio,
    validityNote:
      "Inglis elliptical-hole solution for a wide plate with the major axis perpendicular to remote tension.",
  };
}

export const stressConcentrationFactorTools: ToolManifest = {
  toolKey: "stress-concentration-factor",
  tags: ["structures", "stress-concentration", "kt", "hole", "notch", "inglis", "kirsch"],
  operations: [
    {
      operation: "calculateStressConcentration",
      description:
        "Calculate theoretical stress concentration factor and peak stress for canonical wide-plate hole cases.",
      inputSchema: z.discriminatedUnion("feature", [
        z.object({
          feature: z.literal("circular-hole-wide-plate"),
          nominalStressMpa: z.number().positive(),
          radiusM: z.number().positive(),
        }),
        z.object({
          feature: z.literal("elliptical-hole-wide-plate"),
          nominalStressMpa: z.number().positive(),
          semiMajorAxisM: z.number().positive(),
          semiMinorAxisM: z.number().positive(),
        }),
      ]),
      execute: (input) => calculateStressConcentration(input),
    },
  ],
};
