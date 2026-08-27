import { z } from "zod";
import type { ToolManifest } from "../types";

const RAD_TO_DEG = 180 / Math.PI;

export interface FieldOfViewResult {
  focalLengthMm: number;
  pixelPitchMicrometers: number;
  imageWidthPixels: number;
  imageHeightPixels: number;
  targetDistanceM: number;
  sensorWidthMm: number;
  sensorHeightMm: number;
  sensorDiagonalMm: number;
  horizontalFovDeg: number;
  verticalFovDeg: number;
  diagonalFovDeg: number;
  footprintWidthM: number;
  footprintHeightM: number;
  footprintDiagonalM: number;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) throw new Error(`${label} must be finite.`);
};

export function calculateFieldOfView(input: {
  focalLengthMm: number;
  pixelPitchMicrometers: number;
  imageWidthPixels: number;
  imageHeightPixels: number;
  targetDistanceM: number;
}): FieldOfViewResult {
  ensureFinite(input.focalLengthMm, "Focal length");
  ensureFinite(input.pixelPitchMicrometers, "Pixel pitch");
  ensureFinite(input.imageWidthPixels, "Image width");
  ensureFinite(input.imageHeightPixels, "Image height");
  ensureFinite(input.targetDistanceM, "Target distance");

  if (input.focalLengthMm <= 0) throw new Error("Focal length must be positive.");
  if (input.pixelPitchMicrometers <= 0) throw new Error("Pixel pitch must be positive.");
  if (!Number.isInteger(input.imageWidthPixels) || input.imageWidthPixels <= 0) {
    throw new Error("Image width must be a positive integer.");
  }
  if (!Number.isInteger(input.imageHeightPixels) || input.imageHeightPixels <= 0) {
    throw new Error("Image height must be a positive integer.");
  }
  if (input.targetDistanceM <= 0) throw new Error("Target distance must be positive.");

  const sensorWidthMm = (input.imageWidthPixels * input.pixelPitchMicrometers) / 1000;
  const sensorHeightMm = (input.imageHeightPixels * input.pixelPitchMicrometers) / 1000;
  const sensorDiagonalMm = Math.hypot(sensorWidthMm, sensorHeightMm);
  const horizontalFovDeg = 2 * Math.atan(sensorWidthMm / (2 * input.focalLengthMm)) * RAD_TO_DEG;
  const verticalFovDeg = 2 * Math.atan(sensorHeightMm / (2 * input.focalLengthMm)) * RAD_TO_DEG;
  const diagonalFovDeg = 2 * Math.atan(sensorDiagonalMm / (2 * input.focalLengthMm)) * RAD_TO_DEG;
  const footprintWidthM = (input.targetDistanceM * sensorWidthMm) / input.focalLengthMm;
  const footprintHeightM = (input.targetDistanceM * sensorHeightMm) / input.focalLengthMm;

  return {
    focalLengthMm: input.focalLengthMm,
    pixelPitchMicrometers: input.pixelPitchMicrometers,
    imageWidthPixels: input.imageWidthPixels,
    imageHeightPixels: input.imageHeightPixels,
    targetDistanceM: input.targetDistanceM,
    sensorWidthMm,
    sensorHeightMm,
    sensorDiagonalMm,
    horizontalFovDeg,
    verticalFovDeg,
    diagonalFovDeg,
    footprintWidthM,
    footprintHeightM,
    footprintDiagonalM: Math.hypot(footprintWidthM, footprintHeightM),
  };
}

export const fieldOfViewCalculatorTools: ToolManifest = {
  toolKey: "field-of-view",
  tags: ["imaging", "astronomy", "field-of-view", "camera", "sensor", "footprint"],
  operations: [
    {
      operation: "calculateFieldOfView",
      description: "Calculate camera angular field of view and footprint from focal length and sensor geometry.",
      inputSchema: z.object({
        focalLengthMm: z.number().positive(),
        pixelPitchMicrometers: z.number().positive(),
        imageWidthPixels: z.number().int().positive(),
        imageHeightPixels: z.number().int().positive(),
        targetDistanceM: z.number().positive(),
      }),
      execute: (input) => calculateFieldOfView(input),
    },
  ],
};
