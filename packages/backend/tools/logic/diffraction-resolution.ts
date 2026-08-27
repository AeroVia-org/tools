import { z } from "zod";
import type { ToolManifest } from "../types";

const RAD_TO_ARCSEC = 206264.80624709636;

export interface DiffractionResolutionCalculatorResult {
  wavelengthNm: number;
  wavelengthM: number;
  apertureDiameterMm: number;
  apertureDiameterM: number;
  rangeKm: number;
  rangeM: number;
  angularResolutionRad: number;
  angularResolutionMicrorad: number;
  angularResolutionArcsec: number;
  linearResolutionM: number;
  spotDiameterM: number;
  airyDiskDiameterM: number;
  apertureWavelengthRatio: number;
}

export function calculateDiffractionResolutionCalculator(input: {
  wavelengthNm: number;
  apertureDiameterMm: number;
  rangeKm: number;
}): DiffractionResolutionCalculatorResult {
  if (!Number.isFinite(input.wavelengthNm)) {
    throw new Error("Wavelength must be finite.");
  }

  if (input.wavelengthNm <= 0) {
    throw new Error("Wavelength must be greater than 0.");
  }

  if (!Number.isFinite(input.apertureDiameterMm)) {
    throw new Error("Aperture diameter must be finite.");
  }

  if (input.apertureDiameterMm <= 0) {
    throw new Error("Aperture diameter must be greater than 0.");
  }

  if (!Number.isFinite(input.rangeKm)) {
    throw new Error("Target range must be finite.");
  }

  if (input.rangeKm <= 0) {
    throw new Error("Target range must be greater than 0.");
  }

  const wavelengthM = input.wavelengthNm * 1e-9;
  const apertureDiameterM = input.apertureDiameterMm * 1e-3;
  const rangeM = input.rangeKm * 1000;
  const angularResolutionRad = (1.22 * wavelengthM) / apertureDiameterM;
  const angularResolutionMicrorad = angularResolutionRad * 1e6;
  const angularResolutionArcsec = angularResolutionRad * RAD_TO_ARCSEC;
  const linearResolutionM = angularResolutionRad * rangeM;
  const airyDiskDiameterM = 2 * linearResolutionM;
  const apertureWavelengthRatio = apertureDiameterM / wavelengthM;

  return {
    wavelengthNm: input.wavelengthNm,
    wavelengthM,
    apertureDiameterMm: input.apertureDiameterMm,
    apertureDiameterM,
    rangeKm: input.rangeKm,
    rangeM,
    angularResolutionRad,
    angularResolutionMicrorad,
    angularResolutionArcsec,
    linearResolutionM,
    spotDiameterM: linearResolutionM,
    airyDiskDiameterM,
    apertureWavelengthRatio,
  };
}

export const diffractionResolutionCalculatorTools: ToolManifest = {
  toolKey: "diffraction-resolution",
  tags: ["imaging", "diffraction", "resolution", "optics"],
  operations: [
    {
      operation: "calculateDiffractionResolutionCalculator",
      description: "Calculate Rayleigh angular resolution and target-plane separation for a circular aperture.",
      inputSchema: z.object({
        wavelengthNm: z.number().finite().gt(0),
        apertureDiameterMm: z.number().finite().gt(0),
        rangeKm: z.number().finite().gt(0),
      }),
      execute: (input) => calculateDiffractionResolutionCalculator(input),
    },
  ],
};
