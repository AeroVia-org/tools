import { z } from "zod";
import type { ToolManifest } from "../types";

export interface ShearFlowCalculatorResult {
  shearForceN: number;
  firstMomentAreaM3: number;
  secondMomentAreaM4: number;
  wallThicknessMm: number;
  firstMomentToInertiaRatioPerM: number;
  shearFlowNPerM: number;
  shearFlowMagnitudeNPerM: number;
  shearFlowNPerMm: number;
  shearStressMpa: number;
  shearStressMagnitudeMpa: number;
  shearStressPa: number;
  wallThicknessM: number;
  shearDirection: "positive s-direction" | "negative s-direction" | "zero";
}

export function calculateShearFlowCalculator(input: {
  shearForceN: number;
  firstMomentAreaM3: number;
  secondMomentAreaM4: number;
  wallThicknessMm: number;
}): ShearFlowCalculatorResult {
  if (!Number.isFinite(input.shearForceN)) {
    throw new Error("Shear force must be finite.");
  }

  if (!Number.isFinite(input.firstMomentAreaM3)) {
    throw new Error("First moment of area must be finite.");
  }

  if (!Number.isFinite(input.secondMomentAreaM4)) {
    throw new Error("Second moment of area must be finite.");
  }

  if (input.secondMomentAreaM4 <= 0) {
    throw new Error("Second moment of area must be greater than 0.");
  }

  if (!Number.isFinite(input.wallThicknessMm)) {
    throw new Error("Wall thickness must be finite.");
  }

  if (input.wallThicknessMm <= 0) {
    throw new Error("Wall thickness must be greater than 0.");
  }

  const wallThicknessM = input.wallThicknessMm / 1000;
  const firstMomentToInertiaRatioPerM = input.firstMomentAreaM3 / input.secondMomentAreaM4;
  const shearFlowNPerM = input.shearForceN * firstMomentToInertiaRatioPerM;
  const shearStressPa = shearFlowNPerM / wallThicknessM;
  const shearDirection =
    Math.abs(shearFlowNPerM) < Number.EPSILON
      ? "zero"
      : shearFlowNPerM > 0
        ? "positive s-direction"
        : "negative s-direction";

  return {
    shearForceN: input.shearForceN,
    firstMomentAreaM3: input.firstMomentAreaM3,
    secondMomentAreaM4: input.secondMomentAreaM4,
    wallThicknessMm: input.wallThicknessMm,
    firstMomentToInertiaRatioPerM,
    shearFlowNPerM,
    shearFlowMagnitudeNPerM: Math.abs(shearFlowNPerM),
    shearFlowNPerMm: shearFlowNPerM / 1000,
    shearStressMpa: shearStressPa / 1e6,
    shearStressMagnitudeMpa: Math.abs(shearStressPa / 1e6),
    shearStressPa,
    wallThicknessM,
    shearDirection,
  };
}

export const shearFlowCalculatorTools: ToolManifest = {
  toolKey: "shear-flow",
  tags: ["structures", "shear-flow", "thin-wall"],
  operations: [
    {
      operation: "calculateShearFlowCalculator",
      description:
        "Calculate thin-wall shear flow and shear stress from shear force, first moment, inertia, and wall thickness.",
      inputSchema: z.object({
        shearForceN: z.number().finite(),
        firstMomentAreaM3: z.number().finite(),
        secondMomentAreaM4: z.number().finite().gt(0),
        wallThicknessMm: z.number().finite().gt(0),
      }),
      execute: (input) => calculateShearFlowCalculator(input),
    },
  ],
};
