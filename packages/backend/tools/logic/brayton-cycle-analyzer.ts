import { z } from "zod";
import type { ToolManifest } from "../types";

export interface BraytonCycleResult {
  compressorPressureRatio: number;
  inletTemperatureK: number;
  turbineInletTemperatureK: number;
  gamma: number;
  specificHeatJkgK: number;
  compressorExitTemperatureK: number;
  turbineExitTemperatureK: number;
  compressorWorkJkg: number;
  turbineWorkJkg: number;
  netSpecificWorkJkg: number;
  heatAddedJkg: number;
  thermalEfficiency: number;
  backWorkRatio: number;
}

export function analyzeIdealBraytonCycle(input: {
  compressorPressureRatio: number;
  inletTemperatureK: number;
  turbineInletTemperatureK: number;
  gamma: number;
  specificHeatJkgK: number;
}): BraytonCycleResult {
  if (!Number.isFinite(input.compressorPressureRatio) || input.compressorPressureRatio <= 1) {
    throw new Error("Compressor pressure ratio must be greater than 1.");
  }

  if (!Number.isFinite(input.inletTemperatureK) || input.inletTemperatureK <= 0) {
    throw new Error("Inlet temperature must be positive.");
  }

  if (!Number.isFinite(input.turbineInletTemperatureK) || input.turbineInletTemperatureK <= input.inletTemperatureK) {
    throw new Error("Turbine inlet temperature must exceed inlet temperature.");
  }

  if (!Number.isFinite(input.gamma) || input.gamma <= 1) {
    throw new Error("Specific heat ratio must be greater than 1.");
  }

  if (!Number.isFinite(input.specificHeatJkgK) || input.specificHeatJkgK <= 0) {
    throw new Error("Specific heat must be positive.");
  }

  const exponent = (input.gamma - 1) / input.gamma;
  const compressorExitTemperatureK = input.inletTemperatureK * input.compressorPressureRatio ** exponent;
  const turbineExitTemperatureK = input.turbineInletTemperatureK / input.compressorPressureRatio ** exponent;

  if (compressorExitTemperatureK >= input.turbineInletTemperatureK) {
    throw new Error("Pressure ratio is too high for the selected turbine inlet temperature.");
  }

  const compressorWorkJkg = input.specificHeatJkgK * (compressorExitTemperatureK - input.inletTemperatureK);
  const turbineWorkJkg = input.specificHeatJkgK * (input.turbineInletTemperatureK - turbineExitTemperatureK);
  const heatAddedJkg = input.specificHeatJkgK * (input.turbineInletTemperatureK - compressorExitTemperatureK);
  const netSpecificWorkJkg = turbineWorkJkg - compressorWorkJkg;

  return {
    compressorPressureRatio: input.compressorPressureRatio,
    inletTemperatureK: input.inletTemperatureK,
    turbineInletTemperatureK: input.turbineInletTemperatureK,
    gamma: input.gamma,
    specificHeatJkgK: input.specificHeatJkgK,
    compressorExitTemperatureK,
    turbineExitTemperatureK,
    compressorWorkJkg,
    turbineWorkJkg,
    netSpecificWorkJkg,
    heatAddedJkg,
    thermalEfficiency: netSpecificWorkJkg / heatAddedJkg,
    backWorkRatio: compressorWorkJkg / turbineWorkJkg,
  };
}

export const braytonCycleAnalyzerTools: ToolManifest = {
  toolKey: "brayton-cycle-analyzer",
  tags: ["propulsion", "brayton-cycle", "gas-turbine", "thermal-efficiency"],
  operations: [
    {
      operation: "analyzeIdealBraytonCycle",
      description: "Analyze an ideal Brayton gas-turbine cycle from pressure ratio and temperature limits.",
      inputSchema: z.object({
        compressorPressureRatio: z.number().gt(1),
        inletTemperatureK: z.number().positive(),
        turbineInletTemperatureK: z.number().positive(),
        gamma: z.number().gt(1),
        specificHeatJkgK: z.number().positive(),
      }),
      execute: (input) => analyzeIdealBraytonCycle(input),
    },
  ],
};
