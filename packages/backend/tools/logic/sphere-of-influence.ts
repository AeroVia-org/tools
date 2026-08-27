import { z } from "zod";
import type { ToolManifest } from "../types";

export interface SphereOfInfluenceResult {
  semiMajorAxisKm: number;
  bodyMassKg: number;
  primaryMassKg: number;
  massRatio: number;
  sphereOfInfluenceRadiusKm: number;
}

export function calculateSphereOfInfluence(input: {
  semiMajorAxisKm: number;
  bodyMassKg: number;
  primaryMassKg: number;
}): SphereOfInfluenceResult {
  if (!Number.isFinite(input.semiMajorAxisKm) || input.semiMajorAxisKm <= 0) {
    throw new Error("Semi-major axis must be positive.");
  }

  if (!Number.isFinite(input.bodyMassKg) || input.bodyMassKg <= 0) {
    throw new Error("Body mass must be positive.");
  }

  if (!Number.isFinite(input.primaryMassKg) || input.primaryMassKg <= input.bodyMassKg) {
    throw new Error("Primary mass must exceed body mass.");
  }

  const massRatio = input.bodyMassKg / input.primaryMassKg;

  return {
    semiMajorAxisKm: input.semiMajorAxisKm,
    bodyMassKg: input.bodyMassKg,
    primaryMassKg: input.primaryMassKg,
    massRatio,
    sphereOfInfluenceRadiusKm: input.semiMajorAxisKm * massRatio ** (2 / 5),
  };
}

export const sphereOfInfluenceCalculatorTools: ToolManifest = {
  toolKey: "sphere-of-influence",
  tags: ["orbital-mechanics", "patched-conics", "sphere-of-influence", "mission-design"],
  operations: [
    {
      operation: "calculateSphereOfInfluence",
      description: "Calculate Laplace sphere-of-influence radius from orbit size and mass ratio.",
      inputSchema: z.object({
        semiMajorAxisKm: z.number().positive(),
        bodyMassKg: z.number().positive(),
        primaryMassKg: z.number().positive(),
      }),
      execute: (input) => calculateSphereOfInfluence(input),
    },
  ],
};
