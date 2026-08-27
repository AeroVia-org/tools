import { z } from "zod";
import type { ToolManifest } from "../types";

export interface StagnationTemperatureResult {
  mach: number;
  staticTemperatureK: number;
  gamma: number;
  stagnationTemperatureK: number;
  temperatureRatio: number;
  pressureRatio: number;
  densityRatio: number;
}

export function calculateStagnationTemperature(input: {
  mach: number;
  staticTemperatureK: number;
  gamma: number;
}): StagnationTemperatureResult {
  if (!Number.isFinite(input.mach) || input.mach < 0) {
    throw new Error("Mach number must be a finite non-negative number.");
  }

  if (!Number.isFinite(input.staticTemperatureK) || input.staticTemperatureK <= 0) {
    throw new Error("Static temperature must be positive.");
  }

  if (!Number.isFinite(input.gamma) || input.gamma <= 1) {
    throw new Error("Specific heat ratio must be greater than 1.");
  }

  const temperatureRatio = 1 + ((input.gamma - 1) / 2) * input.mach ** 2;

  return {
    mach: input.mach,
    staticTemperatureK: input.staticTemperatureK,
    gamma: input.gamma,
    stagnationTemperatureK: input.staticTemperatureK * temperatureRatio,
    temperatureRatio,
    pressureRatio: temperatureRatio ** (input.gamma / (input.gamma - 1)),
    densityRatio: temperatureRatio ** (1 / (input.gamma - 1)),
  };
}

export const stagnationTemperatureCalculatorTools: ToolManifest = {
  toolKey: "stagnation-temperature",
  tags: ["aerodynamics", "compressible-flow", "stagnation", "mach"],
  operations: [
    {
      operation: "calculateStagnationTemperature",
      description: "Calculate stagnation temperature and isentropic total-to-static ratios from Mach number.",
      inputSchema: z.object({
        mach: z.number().min(0),
        staticTemperatureK: z.number().positive(),
        gamma: z.number().gt(1),
      }),
      execute: (input) => calculateStagnationTemperature(input),
    },
  ],
};
