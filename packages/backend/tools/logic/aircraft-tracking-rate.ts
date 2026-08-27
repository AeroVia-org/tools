import { z } from "zod";
import type { ToolManifest } from "../types";

export interface AircraftTrackingResult {
  targetSpeedMps: number;
  rangeM: number;
  crossingAngleDeg: number;
  maxBlurDeg: number;
  transverseSpeedMps: number;
  angularRateRadS: number;
  angularRateDegS: number;
  maxExposureSeconds: number | null;
  maxExposureMilliseconds: number | null;
}

export function calculateAircraftTracking(input: {
  targetSpeedMps: number;
  rangeM: number;
  crossingAngleDeg: number;
  maxBlurDeg: number;
}): AircraftTrackingResult {
  if (!Number.isFinite(input.targetSpeedMps) || input.targetSpeedMps <= 0) {
    throw new Error("Target speed must be positive.");
  }

  if (!Number.isFinite(input.rangeM) || input.rangeM <= 0) {
    throw new Error("Range must be positive.");
  }

  if (!Number.isFinite(input.crossingAngleDeg) || input.crossingAngleDeg < 0 || input.crossingAngleDeg > 180) {
    throw new Error("Crossing angle must be between 0 and 180 degrees.");
  }

  if (!Number.isFinite(input.maxBlurDeg) || input.maxBlurDeg <= 0) {
    throw new Error("Maximum blur angle must be positive.");
  }

  const transverseFactor = Math.sin((input.crossingAngleDeg * Math.PI) / 180);
  const transverseSpeedMps = Math.abs(transverseFactor) < 1e-12 ? 0 : input.targetSpeedMps * transverseFactor;

  const angularRateRadS = transverseSpeedMps / input.rangeM;
  const angularRateDegS = (angularRateRadS * 180) / Math.PI;
  const maxExposureSeconds = angularRateDegS === 0 ? null : input.maxBlurDeg / angularRateDegS;

  return {
    targetSpeedMps: input.targetSpeedMps,
    rangeM: input.rangeM,
    crossingAngleDeg: input.crossingAngleDeg,
    maxBlurDeg: input.maxBlurDeg,
    transverseSpeedMps,
    angularRateRadS,
    angularRateDegS,
    maxExposureSeconds,
    maxExposureMilliseconds: maxExposureSeconds === null ? null : maxExposureSeconds * 1000,
  };
}

export const aircraftTrackingCalculatorTools: ToolManifest = {
  toolKey: "aircraft-tracking-rate",
  tags: ["photography", "aircraft", "tracking", "panning", "angular-rate"],
  operations: [
    {
      operation: "calculateAircraftTracking",
      description: "Calculate aircraft angular tracking rate and exposure limit from speed, range, and crossing angle.",
      inputSchema: z.object({
        targetSpeedMps: z.number().positive(),
        rangeM: z.number().positive(),
        crossingAngleDeg: z.number().min(0).max(180),
        maxBlurDeg: z.number().positive(),
      }),
      execute: (input) => calculateAircraftTracking(input),
    },
  ],
};
