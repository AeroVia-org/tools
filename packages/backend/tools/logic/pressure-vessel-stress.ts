import { z } from "zod";
import type { ToolManifest } from "../types";

const SHAPE_VALUES = ["cylinder", "sphere"] as const;

export type PressureVesselShape = (typeof SHAPE_VALUES)[number];

export interface PressureVesselStressResult {
  shape: PressureVesselShape;
  internalPressureMpa: number;
  radiusM: number;
  wallThicknessM: number;
  radiusToThicknessRatio: number;
  hoopStressMpa: number;
  longitudinalStressMpa: number;
  maximumMembraneStressMpa: number;
  thinWallValid: boolean;
  validityNote: string;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function calculateThinWallPressureStress(input: {
  shape: PressureVesselShape;
  internalPressureMpa: number;
  radiusM: number;
  wallThicknessM: number;
}): PressureVesselStressResult {
  ensureFinite(input.internalPressureMpa, "Internal pressure");
  ensureFinite(input.radiusM, "Radius");
  ensureFinite(input.wallThicknessM, "Wall thickness");

  if (!SHAPE_VALUES.includes(input.shape)) {
    throw new Error("Shape must be either cylinder or sphere.");
  }

  if (input.internalPressureMpa <= 0) {
    throw new Error("Internal pressure must be positive.");
  }

  if (input.radiusM <= 0) {
    throw new Error("Radius must be positive.");
  }

  if (input.wallThicknessM <= 0) {
    throw new Error("Wall thickness must be positive.");
  }

  if (input.wallThicknessM >= input.radiusM) {
    throw new Error("Wall thickness must be smaller than the vessel radius.");
  }

  const radiusToThicknessRatio = input.radiusM / input.wallThicknessM;
  const hoopStressMpa =
    input.shape === "cylinder"
      ? (input.internalPressureMpa * input.radiusM) / input.wallThicknessM
      : (input.internalPressureMpa * input.radiusM) / (2 * input.wallThicknessM);
  const longitudinalStressMpa = (input.internalPressureMpa * input.radiusM) / (2 * input.wallThicknessM);

  return {
    shape: input.shape,
    internalPressureMpa: input.internalPressureMpa,
    radiusM: input.radiusM,
    wallThicknessM: input.wallThicknessM,
    radiusToThicknessRatio,
    hoopStressMpa,
    longitudinalStressMpa,
    maximumMembraneStressMpa: Math.max(hoopStressMpa, longitudinalStressMpa),
    thinWallValid: radiusToThicknessRatio >= 10,
    validityNote:
      radiusToThicknessRatio >= 10
        ? "Thin-wall assumption is commonly acceptable because r/t is at least 10."
        : "Thin-wall assumption is weak because r/t is below 10; use thick-wall Lamé theory for design.",
  };
}

export const pressureVesselStressTools: ToolManifest = {
  toolKey: "pressure-vessel-stress",
  tags: ["structures", "pressure-vessel", "hoop-stress", "thin-wall", "membrane-stress"],
  operations: [
    {
      operation: "calculateThinWallPressureStress",
      description: "Calculate thin-wall pressure vessel membrane stresses for cylinders and spheres.",
      inputSchema: z.object({
        shape: z.enum(SHAPE_VALUES),
        internalPressureMpa: z.number().positive(),
        radiusM: z.number().positive(),
        wallThicknessM: z.number().positive(),
      }),
      execute: (input) => calculateThinWallPressureStress(input),
    },
  ],
};
