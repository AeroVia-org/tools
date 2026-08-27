import { z } from "zod";
import type { ToolManifest } from "../types";

export interface SatelliteStreakResult {
  angularRateDegS: number;
  exposureSeconds: number;
  focalLengthMm: number;
  pixelPitchMicrometers: number;
  maxStreakPixels: number;
  pixelScaleArcsecPerPixel: number;
  streakLengthArcsec: number;
  streakLengthPixels: number;
  maxExposureSeconds: number;
}

export function calculateSatelliteStreak(input: {
  angularRateDegS: number;
  exposureSeconds: number;
  focalLengthMm: number;
  pixelPitchMicrometers: number;
  maxStreakPixels: number;
}): SatelliteStreakResult {
  if (!Number.isFinite(input.angularRateDegS) || input.angularRateDegS <= 0) {
    throw new Error("Angular rate must be positive.");
  }

  if (!Number.isFinite(input.exposureSeconds) || input.exposureSeconds <= 0) {
    throw new Error("Exposure time must be positive.");
  }

  if (!Number.isFinite(input.focalLengthMm) || input.focalLengthMm <= 0) {
    throw new Error("Focal length must be positive.");
  }

  if (!Number.isFinite(input.pixelPitchMicrometers) || input.pixelPitchMicrometers <= 0) {
    throw new Error("Pixel pitch must be positive.");
  }

  if (!Number.isFinite(input.maxStreakPixels) || input.maxStreakPixels <= 0) {
    throw new Error("Maximum streak length must be positive.");
  }

  const pixelScaleArcsecPerPixel = (206.265 * input.pixelPitchMicrometers) / input.focalLengthMm;
  const streakLengthArcsec = input.angularRateDegS * 3600 * input.exposureSeconds;
  const streakLengthPixels = streakLengthArcsec / pixelScaleArcsecPerPixel;

  return {
    angularRateDegS: input.angularRateDegS,
    exposureSeconds: input.exposureSeconds,
    focalLengthMm: input.focalLengthMm,
    pixelPitchMicrometers: input.pixelPitchMicrometers,
    maxStreakPixels: input.maxStreakPixels,
    pixelScaleArcsecPerPixel,
    streakLengthArcsec,
    streakLengthPixels,
    maxExposureSeconds: (input.maxStreakPixels * pixelScaleArcsecPerPixel) / (input.angularRateDegS * 3600),
  };
}

export const satelliteStreakCalculatorTools: ToolManifest = {
  toolKey: "satellite-streak",
  tags: ["photography", "satellite", "streak", "pixel-scale", "exposure"],
  operations: [
    {
      operation: "calculateSatelliteStreak",
      description: "Calculate satellite streak length in arcseconds and pixels for a camera/lens exposure.",
      inputSchema: z.object({
        angularRateDegS: z.number().positive(),
        exposureSeconds: z.number().positive(),
        focalLengthMm: z.number().positive(),
        pixelPitchMicrometers: z.number().positive(),
        maxStreakPixels: z.number().positive(),
      }),
      execute: (input) => calculateSatelliteStreak(input),
    },
  ],
};
