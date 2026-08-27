import { z } from "zod";
import type { ToolManifest } from "../types";

const STEFAN_BOLTZMANN_W_M2_K4 = 5.670374419e-8;

export interface ThermalRadiationBalanceResult {
  absorbedPowerW: number;
  radiatingAreaM2: number;
  emissivity: number;
  equilibriumTemperatureK: number;
  equilibriumTemperatureC: number;
  emittedFluxWm2: number;
}

export function calculateThermalRadiationBalance(input: {
  absorbedPowerW: number;
  radiatingAreaM2: number;
  emissivity: number;
}): ThermalRadiationBalanceResult {
  if (!Number.isFinite(input.absorbedPowerW) || input.absorbedPowerW <= 0) {
    throw new Error("Absorbed power must be positive.");
  }

  if (!Number.isFinite(input.radiatingAreaM2) || input.radiatingAreaM2 <= 0) {
    throw new Error("Radiating area must be positive.");
  }

  if (!Number.isFinite(input.emissivity) || input.emissivity <= 0 || input.emissivity > 1) {
    throw new Error("Emissivity must be greater than 0 and no more than 1.");
  }

  const emittedFluxWm2 = input.absorbedPowerW / input.radiatingAreaM2;
  const equilibriumTemperatureK = (emittedFluxWm2 / (input.emissivity * STEFAN_BOLTZMANN_W_M2_K4)) ** 0.25;

  return {
    absorbedPowerW: input.absorbedPowerW,
    radiatingAreaM2: input.radiatingAreaM2,
    emissivity: input.emissivity,
    equilibriumTemperatureK,
    equilibriumTemperatureC: equilibriumTemperatureK - 273.15,
    emittedFluxWm2,
  };
}

export const thermalRadiationBalanceTools: ToolManifest = {
  toolKey: "thermal-radiation-balance",
  tags: ["mission-planning", "thermal", "radiation", "spacecraft", "stefan-boltzmann"],
  operations: [
    {
      operation: "calculateThermalRadiationBalance",
      description: "Calculate radiative equilibrium temperature from absorbed power, radiating area, and emissivity.",
      inputSchema: z.object({
        absorbedPowerW: z.number().positive(),
        radiatingAreaM2: z.number().positive(),
        emissivity: z.number().gt(0).max(1),
      }),
      execute: (input) => calculateThermalRadiationBalance(input),
    },
  ],
};
