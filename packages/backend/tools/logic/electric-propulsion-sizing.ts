import { z } from "zod";
import type { ToolManifest } from "../types";

const STANDARD_GRAVITY_MPS2 = 9.80665;

export interface ElectricPropulsionSizingResult {
  inputPowerW: number;
  efficiency: number;
  specificImpulseS: number;
  exhaustVelocityMps: number;
  thrustN: number;
  thrustMn: number;
  massFlowKgS: number;
  burnDurationDays: number;
  totalImpulseNs: number;
  propellantMassKg: number;
}

export function sizeElectricPropulsion(input: {
  inputPowerW: number;
  efficiency: number;
  specificImpulseS: number;
  burnDurationDays: number;
}): ElectricPropulsionSizingResult {
  if (!Number.isFinite(input.inputPowerW) || input.inputPowerW <= 0) {
    throw new Error("Input power must be positive.");
  }

  if (!Number.isFinite(input.efficiency) || input.efficiency <= 0 || input.efficiency > 1) {
    throw new Error("Efficiency must be greater than 0 and no more than 1.");
  }

  if (!Number.isFinite(input.specificImpulseS) || input.specificImpulseS <= 0) {
    throw new Error("Specific impulse must be positive.");
  }

  if (!Number.isFinite(input.burnDurationDays) || input.burnDurationDays <= 0) {
    throw new Error("Burn duration must be positive.");
  }

  const exhaustVelocityMps = input.specificImpulseS * STANDARD_GRAVITY_MPS2;
  const thrustN = (2 * input.efficiency * input.inputPowerW) / exhaustVelocityMps;
  const massFlowKgS = thrustN / exhaustVelocityMps;
  const burnDurationSeconds = input.burnDurationDays * 86400;

  return {
    inputPowerW: input.inputPowerW,
    efficiency: input.efficiency,
    specificImpulseS: input.specificImpulseS,
    exhaustVelocityMps,
    thrustN,
    thrustMn: thrustN * 1000,
    massFlowKgS,
    burnDurationDays: input.burnDurationDays,
    totalImpulseNs: thrustN * burnDurationSeconds,
    propellantMassKg: massFlowKgS * burnDurationSeconds,
  };
}

export const electricPropulsionSizingTools: ToolManifest = {
  toolKey: "electric-propulsion-sizing",
  tags: ["propulsion", "electric-propulsion", "ion-thruster", "hall-thruster", "power"],
  operations: [
    {
      operation: "sizeElectricPropulsion",
      description:
        "Estimate electric-propulsion thrust, mass flow, total impulse, and propellant mass from power and Isp.",
      inputSchema: z.object({
        inputPowerW: z.number().positive(),
        efficiency: z.number().gt(0).max(1),
        specificImpulseS: z.number().positive(),
        burnDurationDays: z.number().positive(),
      }),
      execute: (input) => sizeElectricPropulsion(input),
    },
  ],
};
