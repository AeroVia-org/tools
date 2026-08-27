import { z } from "zod";
import type { ToolManifest } from "../types";

const ARCSEC_PER_RADIAN = 206_264.80624709636;

export interface PixelScaleSamplingResult {
  pixelPitchMicrometers: number;
  focalLengthMm: number;
  seeingFwhmArcsec: number;
  pixelScaleArcsecPerPixel: number;
  samplingPixelsPerFwhm: number;
  nyquistPixelScaleArcsecPerPixel: number;
  nyquistFocalLengthMm: number;
  samplingClass: "undersampled" | "near-nyquist" | "oversampled";
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) throw new Error(`${label} must be finite.`);
};

export function calculatePixelScaleSampling(input: {
  pixelPitchMicrometers: number;
  focalLengthMm: number;
  seeingFwhmArcsec: number;
}): PixelScaleSamplingResult {
  ensureFinite(input.pixelPitchMicrometers, "Pixel pitch");
  ensureFinite(input.focalLengthMm, "Focal length");
  ensureFinite(input.seeingFwhmArcsec, "Seeing FWHM");

  if (input.pixelPitchMicrometers <= 0) throw new Error("Pixel pitch must be positive.");
  if (input.focalLengthMm <= 0) throw new Error("Focal length must be positive.");
  if (input.seeingFwhmArcsec <= 0) throw new Error("Seeing FWHM must be positive.");

  const pixelScaleArcsecPerPixel = (ARCSEC_PER_RADIAN * input.pixelPitchMicrometers * 1e-3) / input.focalLengthMm;
  const samplingPixelsPerFwhm = input.seeingFwhmArcsec / pixelScaleArcsecPerPixel;
  const nyquistPixelScaleArcsecPerPixel = input.seeingFwhmArcsec / 2;
  const nyquistFocalLengthMm =
    (ARCSEC_PER_RADIAN * input.pixelPitchMicrometers * 1e-3) / nyquistPixelScaleArcsecPerPixel;

  return {
    pixelPitchMicrometers: input.pixelPitchMicrometers,
    focalLengthMm: input.focalLengthMm,
    seeingFwhmArcsec: input.seeingFwhmArcsec,
    pixelScaleArcsecPerPixel,
    samplingPixelsPerFwhm,
    nyquistPixelScaleArcsecPerPixel,
    nyquistFocalLengthMm,
    samplingClass:
      samplingPixelsPerFwhm < 1.8 ? "undersampled" : samplingPixelsPerFwhm <= 3.2 ? "near-nyquist" : "oversampled",
  };
}

export const pixelScaleSamplingTools: ToolManifest = {
  toolKey: "pixel-scale-sampling",
  tags: ["astronomy", "imaging", "pixel-scale", "seeing", "nyquist", "sampling"],
  operations: [
    {
      operation: "calculatePixelScaleSampling",
      description: "Calculate angular pixel scale and seeing-limited sampling guidance for an imaging setup.",
      inputSchema: z.object({
        pixelPitchMicrometers: z.number().positive(),
        focalLengthMm: z.number().positive(),
        seeingFwhmArcsec: z.number().positive(),
      }),
      execute: (input) => calculatePixelScaleSampling(input),
    },
  ],
};
