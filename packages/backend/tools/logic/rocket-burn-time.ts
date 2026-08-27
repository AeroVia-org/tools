import { z } from "zod";
import type { ToolManifest } from "../types";

const STANDARD_GRAVITY_MPS2 = 9.80665;

export interface RocketBurnTimeResult {
  thrustN: number;
  specificImpulseS: number;
  propellantMassKg: number;
  massFlowKgS: number;
  burnTimeS: number;
  totalImpulseNs: number;
  effectiveExhaustVelocityMps: number;
}

export function calculateRocketBurnTime(input: {
  thrustN: number;
  specificImpulseS: number;
  propellantMassKg: number;
}): RocketBurnTimeResult {
  if (!Number.isFinite(input.thrustN)) {
    throw new Error("Thrust must be finite.");
  }

  if (input.thrustN <= 0) {
    throw new Error("Thrust must be greater than 0.");
  }

  if (!Number.isFinite(input.specificImpulseS)) {
    throw new Error("Specific impulse must be finite.");
  }

  if (input.specificImpulseS <= 0) {
    throw new Error("Specific impulse must be greater than 0.");
  }

  if (!Number.isFinite(input.propellantMassKg)) {
    throw new Error("Propellant mass must be finite.");
  }

  if (input.propellantMassKg <= 0) {
    throw new Error("Propellant mass must be greater than 0.");
  }

  const effectiveExhaustVelocityMps = input.specificImpulseS * STANDARD_GRAVITY_MPS2;
  const massFlowKgS = input.thrustN / effectiveExhaustVelocityMps;
  const burnTimeS = input.propellantMassKg / massFlowKgS;
  const totalImpulseNs = input.thrustN * burnTimeS;

  return {
    thrustN: input.thrustN,
    specificImpulseS: input.specificImpulseS,
    propellantMassKg: input.propellantMassKg,
    massFlowKgS,
    burnTimeS,
    totalImpulseNs,
    effectiveExhaustVelocityMps,
  };
}

export const rocketBurnTimeTools: ToolManifest = {
  toolKey: "rocket-burn-time",
  tags: ["rocket", "propulsion", "impulse", "burn-time"],
  operations: [
    {
      operation: "calculateRocketBurnTime",
      description:
        "Calculate propellant mass flow, burn time, and total impulse from thrust, Isp, and propellant mass.",
      inputSchema: z.object({
        thrustN: z.number().gt(0),
        specificImpulseS: z.number().gt(0),
        propellantMassKg: z.number().gt(0),
      }),
      execute: (input) => calculateRocketBurnTime(input),
    },
  ],
};
