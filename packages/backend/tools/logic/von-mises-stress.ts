import { z } from "zod";
import type { ToolManifest } from "../types";

export interface VonMisesStressCalculatorResult {
  sigmaXMpa: number;
  sigmaYMpa: number;
  tauXYMpa: number;
  yieldStrengthMpa: number;
  principalStress1Mpa: number;
  principalStress2Mpa: number;
  maxInPlaneShearMpa: number;
  principalAngleDeg: number;
  vonMisesStressMpa: number;
  yieldUtilization: number;
  reserveToYieldMpa: number;
  safetyFactor: number | null;
  marginOfSafety: number | null;
  yieldState: "elastic-margin" | "at-yield" | "yield-exceeded";
}

export function calculateVonMisesStressCalculator(input: {
  sigmaXMpa: number;
  sigmaYMpa: number;
  tauXYMpa: number;
  yieldStrengthMpa: number;
}): VonMisesStressCalculatorResult {
  if (!Number.isFinite(input.sigmaXMpa)) {
    throw new Error("Sigma x must be finite.");
  }

  if (!Number.isFinite(input.sigmaYMpa)) {
    throw new Error("Sigma y must be finite.");
  }

  if (!Number.isFinite(input.tauXYMpa)) {
    throw new Error("Tau xy must be finite.");
  }

  if (!Number.isFinite(input.yieldStrengthMpa)) {
    throw new Error("Yield strength must be finite.");
  }

  if (input.yieldStrengthMpa <= 0) {
    throw new Error("Yield strength must be greater than 0.");
  }

  const stressAverageMpa = (input.sigmaXMpa + input.sigmaYMpa) / 2;
  const stressRadiusMpa = Math.sqrt(((input.sigmaXMpa - input.sigmaYMpa) / 2) ** 2 + input.tauXYMpa ** 2);
  const principalStress1Mpa = stressAverageMpa + stressRadiusMpa;
  const principalStress2Mpa = stressAverageMpa - stressRadiusMpa;
  const principalAngleDeg =
    input.sigmaXMpa === input.sigmaYMpa && input.tauXYMpa === 0
      ? 0
      : (Math.atan2(2 * input.tauXYMpa, input.sigmaXMpa - input.sigmaYMpa) * 90) / Math.PI;
  const vonMisesStressMpa = Math.sqrt(
    input.sigmaXMpa ** 2 - input.sigmaXMpa * input.sigmaYMpa + input.sigmaYMpa ** 2 + 3 * input.tauXYMpa ** 2,
  );
  const yieldUtilization = vonMisesStressMpa / input.yieldStrengthMpa;
  const safetyFactor = vonMisesStressMpa === 0 ? null : input.yieldStrengthMpa / vonMisesStressMpa;
  const reserveToYieldMpa = input.yieldStrengthMpa - vonMisesStressMpa;
  const marginOfSafety = safetyFactor === null ? null : safetyFactor - 1;
  const yieldState =
    Math.abs(reserveToYieldMpa) <= input.yieldStrengthMpa * 1e-12
      ? "at-yield"
      : reserveToYieldMpa < 0
        ? "yield-exceeded"
        : "elastic-margin";

  return {
    sigmaXMpa: input.sigmaXMpa,
    sigmaYMpa: input.sigmaYMpa,
    tauXYMpa: input.tauXYMpa,
    yieldStrengthMpa: input.yieldStrengthMpa,
    principalStress1Mpa,
    principalStress2Mpa,
    maxInPlaneShearMpa: stressRadiusMpa,
    principalAngleDeg,
    vonMisesStressMpa,
    yieldUtilization,
    reserveToYieldMpa,
    safetyFactor,
    marginOfSafety,
    yieldState,
  };
}

export const vonMisesStressCalculatorTools: ToolManifest = {
  toolKey: "von-mises-stress",
  tags: ["structures", "stress", "von-mises", "yield"],
  operations: [
    {
      operation: "calculateVonMisesStressCalculator",
      description: "Calculate plane-stress von Mises equivalent stress and safety factor.",
      inputSchema: z.object({
        sigmaXMpa: z.number().finite(),
        sigmaYMpa: z.number().finite(),
        tauXYMpa: z.number().finite(),
        yieldStrengthMpa: z.number().finite().gt(0),
      }),
      execute: (input) => calculateVonMisesStressCalculator(input),
    },
  ],
};
