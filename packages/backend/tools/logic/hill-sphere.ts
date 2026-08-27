import { z } from "zod";
import type { ToolManifest } from "../types";

export interface HillSphereResult {
  semiMajorAxisKm: number;
  eccentricity: number;
  bodyMassKg: number;
  primaryMassKg: number;
  hillRadiusKm: number;
  progradeStableOrbitLimitKm: number;
  retrogradeStableOrbitLimitKm: number;
}

export function calculateHillSphere(input: {
  semiMajorAxisKm: number;
  eccentricity: number;
  bodyMassKg: number;
  primaryMassKg: number;
}): HillSphereResult {
  if (!Number.isFinite(input.semiMajorAxisKm) || input.semiMajorAxisKm <= 0) {
    throw new Error("Semi-major axis must be positive.");
  }

  if (!Number.isFinite(input.eccentricity) || input.eccentricity < 0 || input.eccentricity >= 1) {
    throw new Error("Eccentricity must be at least 0 and less than 1.");
  }

  if (!Number.isFinite(input.bodyMassKg) || input.bodyMassKg <= 0) {
    throw new Error("Body mass must be positive.");
  }

  if (!Number.isFinite(input.primaryMassKg) || input.primaryMassKg <= input.bodyMassKg) {
    throw new Error("Primary mass must exceed body mass.");
  }

  const hillRadiusKm =
    input.semiMajorAxisKm * (1 - input.eccentricity) * (input.bodyMassKg / (3 * input.primaryMassKg)) ** (1 / 3);

  return {
    semiMajorAxisKm: input.semiMajorAxisKm,
    eccentricity: input.eccentricity,
    bodyMassKg: input.bodyMassKg,
    primaryMassKg: input.primaryMassKg,
    hillRadiusKm,
    progradeStableOrbitLimitKm: 0.5 * hillRadiusKm,
    retrogradeStableOrbitLimitKm: 0.7 * hillRadiusKm,
  };
}

export const hillSphereCalculatorTools: ToolManifest = {
  toolKey: "hill-sphere",
  tags: ["orbital-mechanics", "hill-sphere", "stability", "moon", "planet"],
  operations: [
    {
      operation: "calculateHillSphere",
      description: "Calculate Hill sphere radius and rough satellite stability limits from orbit and mass ratio.",
      inputSchema: z.object({
        semiMajorAxisKm: z.number().positive(),
        eccentricity: z.number().min(0).lt(1),
        bodyMassKg: z.number().positive(),
        primaryMassKg: z.number().positive(),
      }),
      execute: (input) => calculateHillSphere(input),
    },
  ],
};
