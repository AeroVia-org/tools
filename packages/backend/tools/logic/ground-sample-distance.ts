import { z } from "zod";
import type { ToolManifest } from "../types";

export interface GroundSampleDistanceResult {
  altitudeM: number;
  focalLengthMm: number;
  pixelPitchMicrometers: number;
  imageWidthPixels: number;
  imageHeightPixels: number;
  gsdMPerPixel: number;
  gsdCmPerPixel: number;
  footprintWidthM: number;
  footprintHeightM: number;
  footprintAreaHectares: number;
  swathDiagonalM: number;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function calculateGroundSampleDistance(input: {
  altitudeM: number;
  focalLengthMm: number;
  pixelPitchMicrometers: number;
  imageWidthPixels: number;
  imageHeightPixels: number;
}): GroundSampleDistanceResult {
  ensureFinite(input.altitudeM, "Altitude");
  ensureFinite(input.focalLengthMm, "Focal length");
  ensureFinite(input.pixelPitchMicrometers, "Pixel pitch");
  ensureFinite(input.imageWidthPixels, "Image width");
  ensureFinite(input.imageHeightPixels, "Image height");

  if (input.altitudeM <= 0) {
    throw new Error("Altitude must be positive.");
  }

  if (input.focalLengthMm <= 0) {
    throw new Error("Focal length must be positive.");
  }

  if (input.pixelPitchMicrometers <= 0) {
    throw new Error("Pixel pitch must be positive.");
  }

  if (!Number.isInteger(input.imageWidthPixels) || input.imageWidthPixels <= 0) {
    throw new Error("Image width must be a positive integer.");
  }

  if (!Number.isInteger(input.imageHeightPixels) || input.imageHeightPixels <= 0) {
    throw new Error("Image height must be a positive integer.");
  }

  const gsdMPerPixel = (input.altitudeM * input.pixelPitchMicrometers * 1e-6) / (input.focalLengthMm * 1e-3);
  const footprintWidthM = gsdMPerPixel * input.imageWidthPixels;
  const footprintHeightM = gsdMPerPixel * input.imageHeightPixels;

  return {
    altitudeM: input.altitudeM,
    focalLengthMm: input.focalLengthMm,
    pixelPitchMicrometers: input.pixelPitchMicrometers,
    imageWidthPixels: input.imageWidthPixels,
    imageHeightPixels: input.imageHeightPixels,
    gsdMPerPixel,
    gsdCmPerPixel: gsdMPerPixel * 100,
    footprintWidthM,
    footprintHeightM,
    footprintAreaHectares: (footprintWidthM * footprintHeightM) / 10_000,
    swathDiagonalM: Math.hypot(footprintWidthM, footprintHeightM),
  };
}

export const groundSampleDistanceCalculatorTools: ToolManifest = {
  toolKey: "ground-sample-distance",
  tags: ["photography", "imaging", "uav", "gsd", "footprint", "remote-sensing"],
  operations: [
    {
      operation: "calculateGroundSampleDistance",
      description: "Calculate nadir ground sample distance and image footprint for aerial imaging.",
      inputSchema: z.object({
        altitudeM: z.number().positive(),
        focalLengthMm: z.number().positive(),
        pixelPitchMicrometers: z.number().positive(),
        imageWidthPixels: z.number().int().positive(),
        imageHeightPixels: z.number().int().positive(),
      }),
      execute: (input) => calculateGroundSampleDistance(input),
    },
  ],
};
