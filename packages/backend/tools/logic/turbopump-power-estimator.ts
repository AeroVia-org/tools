import { z } from "zod";
import type { ToolManifest } from "../types";

export interface TurbopumpPowerEstimatorResult {
  massFlowKgS: number;
  pressureRiseMpa: number;
  fluidDensityKgM3: number;
  pumpEfficiency: number;
  volumetricFlowM3S: number;
  hydraulicPowerW: number;
  shaftPowerW: number;
  shaftPowerHp: number;
}

export function calculateTurbopumpPowerEstimator(input: {
  massFlowKgS: number;
  pressureRiseMpa: number;
  fluidDensityKgM3: number;
  pumpEfficiency: number;
}): TurbopumpPowerEstimatorResult {
  if (!Number.isFinite(input.massFlowKgS)) {
    throw new Error("Mass flow must be finite.");
  }

  if (input.massFlowKgS <= 0) {
    throw new Error("Mass flow must be greater than 0.");
  }

  if (!Number.isFinite(input.pressureRiseMpa)) {
    throw new Error("Pressure rise must be finite.");
  }

  if (input.pressureRiseMpa <= 0) {
    throw new Error("Pressure rise must be greater than 0.");
  }

  if (!Number.isFinite(input.fluidDensityKgM3)) {
    throw new Error("Fluid density must be finite.");
  }

  if (input.fluidDensityKgM3 <= 0) {
    throw new Error("Fluid density must be greater than 0.");
  }

  if (!Number.isFinite(input.pumpEfficiency)) {
    throw new Error("Pump efficiency must be finite.");
  }

  if (input.pumpEfficiency <= 0) {
    throw new Error("Pump efficiency must be greater than 0.");
  }

  if (input.pumpEfficiency > 1) {
    throw new Error("Pump efficiency must be no more than 1.");
  }

  const pressureRisePa = input.pressureRiseMpa * 1_000_000;
  const volumetricFlowM3S = input.massFlowKgS / input.fluidDensityKgM3;
  const hydraulicPowerW = volumetricFlowM3S * pressureRisePa;
  const shaftPowerW = hydraulicPowerW / input.pumpEfficiency;

  return {
    massFlowKgS: input.massFlowKgS,
    pressureRiseMpa: input.pressureRiseMpa,
    fluidDensityKgM3: input.fluidDensityKgM3,
    pumpEfficiency: input.pumpEfficiency,
    volumetricFlowM3S,
    hydraulicPowerW,
    shaftPowerW,
    shaftPowerHp: shaftPowerW / 745.699872,
  };
}

export const turbopumpPowerEstimatorTools: ToolManifest = {
  toolKey: "turbopump-power-estimator",
  tags: ["propulsion", "turbopump", "pump", "power"],
  operations: [
    {
      operation: "calculateTurbopumpPowerEstimator",
      description:
        "Estimate hydraulic and shaft power for a pump from mass flow, pressure rise, density, and efficiency.",
      inputSchema: z.object({
        massFlowKgS: z.number().gt(0),
        pressureRiseMpa: z.number().gt(0),
        fluidDensityKgM3: z.number().gt(0),
        pumpEfficiency: z.number().gt(0).max(1),
      }),
      execute: (input) => calculateTurbopumpPowerEstimator(input),
    },
  ],
};
