import { z } from "zod";
import type { ToolManifest } from "../types";

const DEG_TO_RAD = Math.PI / 180;

export interface PolarizationLossResult {
  mismatchAngleDeg: number;
  mismatchAngleRad: number;
  polarizationLossFactor: number;
  polarizationLossDb: number | null;
  receivedPowerFraction: number;
  crossPolarIsolationDb: number | null;
  isOrthogonal: boolean;
}

export function calculateLinearPolarizationLoss(input: { mismatchAngleDeg: number }): PolarizationLossResult {
  if (!Number.isFinite(input.mismatchAngleDeg) || input.mismatchAngleDeg < 0 || input.mismatchAngleDeg > 90) {
    throw new Error("Mismatch angle must be finite and between 0 and 90 degrees.");
  }

  const mismatchAngleRad = input.mismatchAngleDeg * DEG_TO_RAD;
  const polarizationAlignment = Math.cos(mismatchAngleRad);
  const polarizationLossFactor = Math.abs(polarizationAlignment) < 1e-15 ? 0 : polarizationAlignment ** 2;
  const isOrthogonal = polarizationLossFactor === 0;
  const polarizationLossDb = isOrthogonal ? null : -10 * Math.log10(polarizationLossFactor);
  const rejectedPowerFraction = 1 - polarizationLossFactor;
  const crossPolarIsolationDb =
    rejectedPowerFraction <= 0
      ? null
      : isOrthogonal
        ? null
        : -10 * Math.log10(rejectedPowerFraction / Math.max(polarizationLossFactor, 1e-300));

  return {
    mismatchAngleDeg: input.mismatchAngleDeg,
    mismatchAngleRad,
    polarizationLossFactor,
    polarizationLossDb,
    receivedPowerFraction: polarizationLossFactor,
    crossPolarIsolationDb,
    isOrthogonal,
  };
}

export const polarizationLossCalculatorTools: ToolManifest = {
  toolKey: "polarization-loss",
  tags: ["communications", "antenna", "polarization", "link-budget", "rf"],
  operations: [
    {
      operation: "calculateLinearPolarizationLoss",
      description:
        "Calculate linear polarization mismatch loss from the angle between transmit and receive polarization.",
      inputSchema: z.object({
        mismatchAngleDeg: z.number().min(0).max(90),
      }),
      execute: (input) => calculateLinearPolarizationLoss(input),
    },
  ],
};
