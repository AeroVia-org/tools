import { z } from "zod";
import type { ToolManifest } from "../types";

const KG_TO_LB = 2.2046226218487757;
const NEWTON_TO_LBF = 0.22480894387096;

export interface TsfcResult {
  fuelMassFlowKgS: number;
  thrustN: number;
  tsfcKgPerNs: number;
  tsfcKgPerNh: number;
  tsfcLbPerLbfH: number;
  fuelFlowKgH: number;
}

export function calculateThrustSpecificFuelConsumption(input: {
  fuelMassFlowKgS: number;
  thrustN: number;
}): TsfcResult {
  if (!Number.isFinite(input.fuelMassFlowKgS) || input.fuelMassFlowKgS <= 0) {
    throw new Error("Fuel mass flow must be positive.");
  }

  if (!Number.isFinite(input.thrustN) || input.thrustN <= 0) {
    throw new Error("Thrust must be positive.");
  }

  const tsfcKgPerNs = input.fuelMassFlowKgS / input.thrustN;

  return {
    fuelMassFlowKgS: input.fuelMassFlowKgS,
    thrustN: input.thrustN,
    tsfcKgPerNs,
    tsfcKgPerNh: tsfcKgPerNs * 3600,
    tsfcLbPerLbfH: tsfcKgPerNs * (KG_TO_LB / NEWTON_TO_LBF) * 3600,
    fuelFlowKgH: input.fuelMassFlowKgS * 3600,
  };
}

export const thrustSpecificFuelConsumptionTools: ToolManifest = {
  toolKey: "thrust-specific-fuel-consumption",
  tags: ["propulsion", "fuel", "tsfc", "jet-engine", "performance"],
  operations: [
    {
      operation: "calculateThrustSpecificFuelConsumption",
      description: "Calculate thrust-specific fuel consumption from fuel mass flow and thrust.",
      inputSchema: z.object({
        fuelMassFlowKgS: z.number().positive(),
        thrustN: z.number().positive(),
      }),
      execute: (input) => calculateThrustSpecificFuelConsumption(input),
    },
  ],
};
