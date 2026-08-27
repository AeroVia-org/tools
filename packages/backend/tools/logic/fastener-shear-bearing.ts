import { z } from "zod";
import type { ToolManifest } from "../types";

export type FastenerJointMode = "single-shear" | "double-shear";

export interface FastenerShearBearingResult {
  jointMode: FastenerJointMode;
  appliedLoadN: number;
  fastenerCount: number;
  fastenerDiameterM: number;
  plateThicknessM: number;
  shearAllowableMpa: number;
  bearingAllowableMpa: number;
  shearPlanesPerFastener: number;
  fastenerAreaM2: number;
  totalShearAreaM2: number;
  bearingAreaM2: number;
  shearStressMpa: number;
  bearingStressMpa: number;
  shearFactorOfSafety: number;
  bearingFactorOfSafety: number;
  shearMarginOfSafety: number;
  bearingMarginOfSafety: number;
  controllingMode: "shear" | "bearing";
  controllingMarginOfSafety: number;
  utilization: number;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function calculateFastenerShearBearing(input: {
  jointMode: FastenerJointMode;
  appliedLoadN: number;
  fastenerCount: number;
  fastenerDiameterM: number;
  plateThicknessM: number;
  shearAllowableMpa: number;
  bearingAllowableMpa: number;
}): FastenerShearBearingResult {
  ensureFinite(input.appliedLoadN, "Applied load");
  ensureFinite(input.fastenerCount, "Fastener count");
  ensureFinite(input.fastenerDiameterM, "Fastener diameter");
  ensureFinite(input.plateThicknessM, "Plate thickness");
  ensureFinite(input.shearAllowableMpa, "Shear allowable");
  ensureFinite(input.bearingAllowableMpa, "Bearing allowable");

  if (input.appliedLoadN <= 0) {
    throw new Error("Applied load must be positive.");
  }

  if (!Number.isInteger(input.fastenerCount) || input.fastenerCount <= 0) {
    throw new Error("Fastener count must be a positive integer.");
  }

  if (input.fastenerDiameterM <= 0) {
    throw new Error("Fastener diameter must be positive.");
  }

  if (input.plateThicknessM <= 0) {
    throw new Error("Plate thickness must be positive.");
  }

  if (input.shearAllowableMpa <= 0) {
    throw new Error("Shear allowable must be positive.");
  }

  if (input.bearingAllowableMpa <= 0) {
    throw new Error("Bearing allowable must be positive.");
  }

  const shearPlanesPerFastener = input.jointMode === "single-shear" ? 1 : 2;
  const fastenerAreaM2 = (Math.PI * input.fastenerDiameterM ** 2) / 4;
  const totalShearAreaM2 = fastenerAreaM2 * input.fastenerCount * shearPlanesPerFastener;
  const bearingAreaM2 = input.fastenerDiameterM * input.plateThicknessM * input.fastenerCount;
  const shearStressMpa = input.appliedLoadN / totalShearAreaM2 / 1e6;
  const bearingStressMpa = input.appliedLoadN / bearingAreaM2 / 1e6;
  const shearFactorOfSafety = input.shearAllowableMpa / shearStressMpa;
  const bearingFactorOfSafety = input.bearingAllowableMpa / bearingStressMpa;
  const shearMarginOfSafety = shearFactorOfSafety - 1;
  const bearingMarginOfSafety = bearingFactorOfSafety - 1;
  const controllingMode = shearMarginOfSafety <= bearingMarginOfSafety ? "shear" : "bearing";
  const controllingMarginOfSafety = Math.min(shearMarginOfSafety, bearingMarginOfSafety);

  return {
    jointMode: input.jointMode,
    appliedLoadN: input.appliedLoadN,
    fastenerCount: input.fastenerCount,
    fastenerDiameterM: input.fastenerDiameterM,
    plateThicknessM: input.plateThicknessM,
    shearAllowableMpa: input.shearAllowableMpa,
    bearingAllowableMpa: input.bearingAllowableMpa,
    shearPlanesPerFastener,
    fastenerAreaM2,
    totalShearAreaM2,
    bearingAreaM2,
    shearStressMpa,
    bearingStressMpa,
    shearFactorOfSafety,
    bearingFactorOfSafety,
    shearMarginOfSafety,
    bearingMarginOfSafety,
    controllingMode,
    controllingMarginOfSafety,
    utilization: 1 / Math.min(shearFactorOfSafety, bearingFactorOfSafety),
  };
}

export const fastenerShearBearingTools: ToolManifest = {
  toolKey: "fastener-shear-bearing",
  tags: ["structures", "fastener", "shear", "bearing", "margin-of-safety", "joint"],
  operations: [
    {
      operation: "calculateFastenerShearBearing",
      description: "Calculate fastener shear stress, plate bearing stress, and structural margins for a bolted joint.",
      inputSchema: z.object({
        jointMode: z.enum(["single-shear", "double-shear"]),
        appliedLoadN: z.number().positive(),
        fastenerCount: z.number().int().positive(),
        fastenerDiameterM: z.number().positive(),
        plateThicknessM: z.number().positive(),
        shearAllowableMpa: z.number().positive(),
        bearingAllowableMpa: z.number().positive(),
      }),
      execute: (input) => calculateFastenerShearBearing(input),
    },
  ],
};
