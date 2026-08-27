import { z } from "zod";
import type { ToolManifest } from "../types";

export interface CompressorTipSpeedResult {
  rotorDiameterM: number;
  rotationalSpeedRpm: number;
  inletTemperatureK: number;
  gamma: number;
  gasConstantJkgK: number;
  tipSpeedMps: number;
  speedOfSoundMps: number;
  tipMach: number;
  correctedSpeedRpm: number;
}

export function calculateCompressorTipSpeed(input: {
  rotorDiameterM: number;
  rotationalSpeedRpm: number;
  inletTemperatureK: number;
  gamma: number;
  gasConstantJkgK: number;
}): CompressorTipSpeedResult {
  if (!Number.isFinite(input.rotorDiameterM)) {
    throw new Error("Rotor diameter must be finite.");
  }

  if (input.rotorDiameterM <= 0) {
    throw new Error("Rotor diameter must be greater than 0.");
  }

  if (!Number.isFinite(input.rotationalSpeedRpm)) {
    throw new Error("Rotational speed must be finite.");
  }

  if (input.rotationalSpeedRpm <= 0) {
    throw new Error("Rotational speed must be greater than 0.");
  }

  if (!Number.isFinite(input.inletTemperatureK)) {
    throw new Error("Inlet temperature must be finite.");
  }

  if (input.inletTemperatureK <= 0) {
    throw new Error("Inlet temperature must be greater than 0.");
  }

  if (!Number.isFinite(input.gamma)) {
    throw new Error("Specific heat ratio must be finite.");
  }

  if (input.gamma <= 1) {
    throw new Error("Specific heat ratio must be greater than 1.");
  }

  if (!Number.isFinite(input.gasConstantJkgK)) {
    throw new Error("Gas constant must be finite.");
  }

  if (input.gasConstantJkgK <= 0) {
    throw new Error("Gas constant must be greater than 0.");
  }

  const tipSpeedMps = (Math.PI * input.rotorDiameterM * input.rotationalSpeedRpm) / 60;
  const speedOfSoundMps = Math.sqrt(input.gamma * input.gasConstantJkgK * input.inletTemperatureK);
  const tipMach = tipSpeedMps / speedOfSoundMps;
  const correctedSpeedRpm = input.rotationalSpeedRpm * Math.sqrt(288.15 / input.inletTemperatureK);

  return {
    rotorDiameterM: input.rotorDiameterM,
    rotationalSpeedRpm: input.rotationalSpeedRpm,
    inletTemperatureK: input.inletTemperatureK,
    gamma: input.gamma,
    gasConstantJkgK: input.gasConstantJkgK,
    tipSpeedMps,
    speedOfSoundMps,
    tipMach,
    correctedSpeedRpm,
  };
}

export const compressorTipSpeedTools: ToolManifest = {
  toolKey: "compressor-tip-speed",
  tags: ["propulsion", "compressor", "mach", "turbomachinery"],
  operations: [
    {
      operation: "calculateCompressorTipSpeed",
      description: "Calculate rotor tip speed, corrected speed, and tip Mach number for compressor preliminary checks.",
      inputSchema: z.object({
        rotorDiameterM: z.number().gt(0),
        rotationalSpeedRpm: z.number().gt(0),
        inletTemperatureK: z.number().gt(0),
        gamma: z.number().gt(1),
        gasConstantJkgK: z.number().gt(0),
      }),
      execute: (input) => calculateCompressorTipSpeed(input),
    },
  ],
};
