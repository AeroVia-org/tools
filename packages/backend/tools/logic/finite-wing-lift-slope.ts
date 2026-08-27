import { z } from "zod";
import type { ToolManifest } from "../types";

const DEG_TO_RAD = Math.PI / 180;

export interface FiniteWingLiftSlopeResult {
  airfoilLiftSlopePerRad: number;
  aspectRatio: number;
  spanEfficiency: number;
  liftSlopePerRad: number;
  liftSlopePerDeg: number;
  downwashFactor: number;
  idealEllipticSlopePerRad: number;
}

export function calculateFiniteWingLiftSlope(input: {
  airfoilLiftSlopePerRad: number;
  aspectRatio: number;
  spanEfficiency: number;
}): FiniteWingLiftSlopeResult {
  if (!Number.isFinite(input.airfoilLiftSlopePerRad)) {
    throw new Error("Airfoil lift slope must be finite.");
  }

  if (input.airfoilLiftSlopePerRad <= 0) {
    throw new Error("Airfoil lift slope must be greater than 0.");
  }

  if (!Number.isFinite(input.aspectRatio)) {
    throw new Error("Aspect ratio must be finite.");
  }

  if (input.aspectRatio <= 0) {
    throw new Error("Aspect ratio must be greater than 0.");
  }

  if (!Number.isFinite(input.spanEfficiency)) {
    throw new Error("Span efficiency must be finite.");
  }

  if (input.spanEfficiency <= 0) {
    throw new Error("Span efficiency must be greater than 0.");
  }

  if (input.spanEfficiency > 1) {
    throw new Error("Span efficiency must be no more than 1.");
  }

  const downwashFactor = input.airfoilLiftSlopePerRad / (Math.PI * input.spanEfficiency * input.aspectRatio);
  const liftSlopePerRad = input.airfoilLiftSlopePerRad / (1 + downwashFactor);
  const idealEllipticSlopePerRad = (2 * Math.PI * input.aspectRatio) / (input.aspectRatio + 2);

  return {
    airfoilLiftSlopePerRad: input.airfoilLiftSlopePerRad,
    aspectRatio: input.aspectRatio,
    spanEfficiency: input.spanEfficiency,
    liftSlopePerRad,
    liftSlopePerDeg: liftSlopePerRad * DEG_TO_RAD,
    downwashFactor,
    idealEllipticSlopePerRad,
  };
}

export const finiteWingLiftSlopeTools: ToolManifest = {
  toolKey: "finite-wing-lift-slope",
  tags: ["aerodynamics", "finite-wing", "lift-slope"],
  operations: [
    {
      operation: "calculateFiniteWingLiftSlope",
      description: "Estimate 3D wing lift-curve slope from 2D airfoil slope, aspect ratio, and span efficiency.",
      inputSchema: z.object({
        airfoilLiftSlopePerRad: z.number().gt(0),
        aspectRatio: z.number().gt(0),
        spanEfficiency: z.number().gt(0).max(1),
      }),
      execute: (input) => calculateFiniteWingLiftSlope(input),
    },
  ],
};
