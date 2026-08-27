import { z } from "zod";
import type { ToolManifest } from "../types";

export interface SafetyFactorResult {
  allowableStressMpa: number;
  appliedStressMpa: number;
  factorOfSafety: number;
  marginOfSafety: number;
  utilization: number;
  reserveStressMpa: number;
  status: "positive-margin" | "zero-margin" | "negative-margin";
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function calculateSafetyFactor(input: {
  allowableStressMpa: number;
  appliedStressMpa: number;
}): SafetyFactorResult {
  ensureFinite(input.allowableStressMpa, "Allowable stress");
  ensureFinite(input.appliedStressMpa, "Applied stress");

  if (input.allowableStressMpa <= 0) {
    throw new Error("Allowable stress must be positive.");
  }

  if (input.appliedStressMpa <= 0) {
    throw new Error("Applied stress must be positive.");
  }

  const factorOfSafety = input.allowableStressMpa / input.appliedStressMpa;
  const marginOfSafety = factorOfSafety - 1;
  const utilization = input.appliedStressMpa / input.allowableStressMpa;
  const reserveStressMpa = input.allowableStressMpa - input.appliedStressMpa;

  return {
    allowableStressMpa: input.allowableStressMpa,
    appliedStressMpa: input.appliedStressMpa,
    factorOfSafety,
    marginOfSafety,
    utilization,
    reserveStressMpa,
    status: marginOfSafety > 0.01 ? "positive-margin" : marginOfSafety >= -0.01 ? "zero-margin" : "negative-margin",
  };
}

export const safetyFactorCalculatorTools: ToolManifest = {
  toolKey: "safety-factor-margin",
  tags: ["structures", "factor-of-safety", "margin-of-safety", "allowable", "stress"],
  operations: [
    {
      operation: "calculateSafetyFactor",
      description: "Calculate structural factor of safety, margin of safety, utilization, and stress reserve.",
      inputSchema: z.object({
        allowableStressMpa: z.number().positive(),
        appliedStressMpa: z.number().positive(),
      }),
      execute: (input) => calculateSafetyFactor(input),
    },
  ],
};
