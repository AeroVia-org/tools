import { z } from "zod";
import type { ToolManifest } from "../types";

export interface ColumnBucklingResult {
  elasticModulusGpa: number;
  areaMomentOfInertiaM4: number;
  unsupportedLengthM: number;
  effectiveLengthFactor: number;
  effectiveLengthM: number;
  axialLoadKn: number;
  criticalLoadN: number;
  criticalLoadKn: number;
  marginOfSafety: number;
  loadRatio: number;
  status: "below-critical" | "at-critical" | "above-critical";
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function calculateEulerBuckling(input: {
  elasticModulusGpa: number;
  areaMomentOfInertiaM4: number;
  unsupportedLengthM: number;
  effectiveLengthFactor: number;
  axialLoadKn: number;
}): ColumnBucklingResult {
  ensureFinite(input.elasticModulusGpa, "Elastic modulus");
  ensureFinite(input.areaMomentOfInertiaM4, "Area moment of inertia");
  ensureFinite(input.unsupportedLengthM, "Unsupported length");
  ensureFinite(input.effectiveLengthFactor, "Effective length factor");
  ensureFinite(input.axialLoadKn, "Axial load");

  if (input.elasticModulusGpa <= 0) {
    throw new Error("Elastic modulus must be positive.");
  }

  if (input.areaMomentOfInertiaM4 <= 0) {
    throw new Error("Area moment of inertia must be positive.");
  }

  if (input.unsupportedLengthM <= 0) {
    throw new Error("Unsupported length must be positive.");
  }

  if (input.effectiveLengthFactor <= 0 || input.effectiveLengthFactor > 3) {
    throw new Error("Effective length factor must be greater than 0 and no more than 3.");
  }

  if (input.axialLoadKn <= 0) {
    throw new Error("Axial load must be positive.");
  }

  const effectiveLengthM = input.effectiveLengthFactor * input.unsupportedLengthM;
  const elasticModulusPa = input.elasticModulusGpa * 1e9;
  const criticalLoadN =
    (Math.PI * Math.PI * elasticModulusPa * input.areaMomentOfInertiaM4) / (effectiveLengthM * effectiveLengthM);
  const criticalLoadKn = criticalLoadN / 1000;
  const loadRatio = input.axialLoadKn / criticalLoadKn;
  const marginOfSafety = criticalLoadKn / input.axialLoadKn - 1;

  return {
    elasticModulusGpa: input.elasticModulusGpa,
    areaMomentOfInertiaM4: input.areaMomentOfInertiaM4,
    unsupportedLengthM: input.unsupportedLengthM,
    effectiveLengthFactor: input.effectiveLengthFactor,
    effectiveLengthM,
    axialLoadKn: input.axialLoadKn,
    criticalLoadN,
    criticalLoadKn,
    marginOfSafety,
    loadRatio,
    status: loadRatio < 0.98 ? "below-critical" : loadRatio <= 1.02 ? "at-critical" : "above-critical",
  };
}

export const columnBucklingCalculatorTools: ToolManifest = {
  toolKey: "column-buckling",
  tags: ["structures", "buckling", "euler", "column", "effective-length"],
  operations: [
    {
      operation: "calculateEulerBuckling",
      description: "Calculate Euler critical buckling load and margin for a prismatic column.",
      inputSchema: z.object({
        elasticModulusGpa: z.number().positive(),
        areaMomentOfInertiaM4: z.number().positive(),
        unsupportedLengthM: z.number().positive(),
        effectiveLengthFactor: z.number().positive().max(3),
        axialLoadKn: z.number().positive(),
      }),
      execute: (input) => calculateEulerBuckling(input),
    },
  ],
};
