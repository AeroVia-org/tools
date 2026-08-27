import { z } from "zod";
import type { ToolManifest } from "../types";

const SPEED_OF_LIGHT_MPS = 299_792_458;
const RAD_TO_DEG = 180 / Math.PI;

export interface ParabolicAntennaGainResult {
  diameterM: number;
  frequencyGHz: number;
  apertureEfficiency: number;
  wavelengthM: number;
  gainLinear: number;
  gainDbi: number;
  physicalApertureM2: number;
  effectiveApertureM2: number;
  halfPowerBeamwidthDeg: number;
  firstNullBeamwidthDeg: number;
  farFieldDistanceM: number;
}

const ensurePositive = (value: number, label: string) => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
};

export function calculateParabolicAntennaGain(input: {
  diameterM: number;
  frequencyGHz: number;
  apertureEfficiency: number;
}): ParabolicAntennaGainResult {
  ensurePositive(input.diameterM, "Diameter");
  ensurePositive(input.frequencyGHz, "Frequency");

  if (!Number.isFinite(input.apertureEfficiency) || input.apertureEfficiency <= 0 || input.apertureEfficiency > 1) {
    throw new Error("Aperture efficiency must be greater than 0 and no more than 1.");
  }

  const frequencyHz = input.frequencyGHz * 1e9;
  const wavelengthM = SPEED_OF_LIGHT_MPS / frequencyHz;
  const physicalApertureM2 = (Math.PI * input.diameterM ** 2) / 4;
  const effectiveApertureM2 = input.apertureEfficiency * physicalApertureM2;
  const gainLinear = (4 * Math.PI * effectiveApertureM2) / wavelengthM ** 2;
  const gainDbi = 10 * Math.log10(gainLinear);
  const apertureInWavelengths = input.diameterM / wavelengthM;
  const halfPowerBeamwidthDeg = 70 / apertureInWavelengths;
  const firstNullBeamwidthDeg = 2.44 * (wavelengthM / input.diameterM) * RAD_TO_DEG;
  const farFieldDistanceM = (2 * input.diameterM ** 2) / wavelengthM;

  return {
    diameterM: input.diameterM,
    frequencyGHz: input.frequencyGHz,
    apertureEfficiency: input.apertureEfficiency,
    wavelengthM,
    gainLinear,
    gainDbi,
    physicalApertureM2,
    effectiveApertureM2,
    halfPowerBeamwidthDeg,
    firstNullBeamwidthDeg,
    farFieldDistanceM,
  };
}

export const antennaGainCalculatorTools: ToolManifest = {
  toolKey: "antenna-gain",
  tags: ["communications", "antenna", "parabolic-dish", "gain", "beamwidth"],
  operations: [
    {
      operation: "calculateParabolicAntennaGain",
      description: "Calculate parabolic dish gain, effective aperture, beamwidth, and far-field distance.",
      inputSchema: z.object({
        diameterM: z.number().positive(),
        frequencyGHz: z.number().positive(),
        apertureEfficiency: z.number().positive().max(1),
      }),
      execute: (input) => calculateParabolicAntennaGain(input),
    },
  ],
};
