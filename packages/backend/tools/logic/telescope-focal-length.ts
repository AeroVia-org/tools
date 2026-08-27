import { z } from "zod";
import type { ToolManifest } from "../types";

export interface TelescopeFocalLengthResult {
  telescopeFocalLengthMm: number;
  apertureMm: number;
  eyepieceFocalLengthMm: number;
  barlowFactor: number;
  effectiveFocalLengthMm: number;
  focalRatio: number;
  magnification: number;
  exitPupilMm: number;
}

export function calculateTelescopeFocalLength(input: {
  telescopeFocalLengthMm: number;
  apertureMm: number;
  eyepieceFocalLengthMm: number;
  barlowFactor: number;
}): TelescopeFocalLengthResult {
  if (!Number.isFinite(input.telescopeFocalLengthMm) || input.telescopeFocalLengthMm <= 0) {
    throw new Error("Telescope focal length must be positive.");
  }

  if (!Number.isFinite(input.apertureMm) || input.apertureMm <= 0) {
    throw new Error("Aperture must be positive.");
  }

  if (!Number.isFinite(input.eyepieceFocalLengthMm) || input.eyepieceFocalLengthMm <= 0) {
    throw new Error("Eyepiece focal length must be positive.");
  }

  if (!Number.isFinite(input.barlowFactor) || input.barlowFactor <= 0) {
    throw new Error("Barlow/reducer factor must be positive.");
  }

  const effectiveFocalLengthMm = input.telescopeFocalLengthMm * input.barlowFactor;
  const magnification = effectiveFocalLengthMm / input.eyepieceFocalLengthMm;

  return {
    telescopeFocalLengthMm: input.telescopeFocalLengthMm,
    apertureMm: input.apertureMm,
    eyepieceFocalLengthMm: input.eyepieceFocalLengthMm,
    barlowFactor: input.barlowFactor,
    effectiveFocalLengthMm,
    focalRatio: effectiveFocalLengthMm / input.apertureMm,
    magnification,
    exitPupilMm: input.apertureMm / magnification,
  };
}

export const telescopeFocalLengthCalculatorTools: ToolManifest = {
  toolKey: "telescope-focal-length",
  tags: ["astronomy", "photography", "telescope", "focal-length", "magnification"],
  operations: [
    {
      operation: "calculateTelescopeFocalLength",
      description:
        "Calculate effective focal length, focal ratio, magnification, and exit pupil for a telescope setup.",
      inputSchema: z.object({
        telescopeFocalLengthMm: z.number().positive(),
        apertureMm: z.number().positive(),
        eyepieceFocalLengthMm: z.number().positive(),
        barlowFactor: z.number().positive(),
      }),
      execute: (input) => calculateTelescopeFocalLength(input),
    },
  ],
};
