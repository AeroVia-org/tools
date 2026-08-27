import { z } from "zod";
import type { ToolManifest } from "../types";

export interface NaturalFrequencyResult {
  stiffnessNPerM: number;
  massKg: number;
  dampingRatio: number;
  naturalCircularFrequencyRadS: number;
  naturalFrequencyHz: number;
  dampedCircularFrequencyRadS: number;
  dampedFrequencyHz: number;
  periodSeconds: number;
  criticalDampingNsPerM: number;
  dampingCoefficientNsPerM: number;
  dampingRegime: "undamped" | "underdamped" | "critically-damped" | "overdamped";
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function calculateSingleDofNaturalFrequency(input: {
  stiffnessNPerM: number;
  massKg: number;
  dampingRatio?: number;
}): NaturalFrequencyResult {
  ensureFinite(input.stiffnessNPerM, "Stiffness");
  ensureFinite(input.massKg, "Mass");

  if (input.stiffnessNPerM <= 0) {
    throw new Error("Stiffness must be positive.");
  }

  if (input.massKg <= 0) {
    throw new Error("Mass must be positive.");
  }

  const dampingRatio = input.dampingRatio ?? 0;
  if (!Number.isFinite(dampingRatio) || dampingRatio < 0 || dampingRatio > 2) {
    throw new Error("Damping ratio must be between 0 and 2.");
  }

  const naturalCircularFrequencyRadS = Math.sqrt(input.stiffnessNPerM / input.massKg);
  const naturalFrequencyHz = naturalCircularFrequencyRadS / (2 * Math.PI);
  const dampedCircularFrequencyRadS =
    dampingRatio < 1 ? naturalCircularFrequencyRadS * Math.sqrt(1 - dampingRatio * dampingRatio) : 0;
  const criticalDampingNsPerM = 2 * Math.sqrt(input.stiffnessNPerM * input.massKg);

  return {
    stiffnessNPerM: input.stiffnessNPerM,
    massKg: input.massKg,
    dampingRatio,
    naturalCircularFrequencyRadS,
    naturalFrequencyHz,
    dampedCircularFrequencyRadS,
    dampedFrequencyHz: dampedCircularFrequencyRadS / (2 * Math.PI),
    periodSeconds: 1 / naturalFrequencyHz,
    criticalDampingNsPerM,
    dampingCoefficientNsPerM: dampingRatio * criticalDampingNsPerM,
    dampingRegime:
      dampingRatio === 0
        ? "undamped"
        : dampingRatio < 1
          ? "underdamped"
          : dampingRatio === 1
            ? "critically-damped"
            : "overdamped",
  };
}

export const naturalFrequencyCalculatorTools: ToolManifest = {
  toolKey: "natural-frequency",
  tags: ["structures", "vibrations", "natural-frequency", "mass-spring", "damping"],
  operations: [
    {
      operation: "calculateSingleDofNaturalFrequency",
      description:
        "Calculate natural frequency, damped frequency, period, and damping properties for a SDOF oscillator.",
      inputSchema: z.object({
        stiffnessNPerM: z.number().positive(),
        massKg: z.number().positive(),
        dampingRatio: z.number().min(0).max(2).optional(),
      }),
      execute: (input) => calculateSingleDofNaturalFrequency(input),
    },
  ],
};
