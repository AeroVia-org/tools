import { z } from "zod";
import type { ToolManifest } from "../types";

const STANDARD_GRAVITY_MPS2 = 9.80665;

export interface EffectiveExhaustVelocityResult {
  specificImpulseS: number;
  thrustN: number;
  effectiveExhaustVelocityMps: number;
  massFlowKgS: number;
  jetPowerW: number;
}

export function calculateEffectiveExhaustVelocity(input: {
  specificImpulseS: number;
  thrustN: number;
}): EffectiveExhaustVelocityResult {
  if (!Number.isFinite(input.specificImpulseS)) {
    throw new Error("Specific impulse must be finite.");
  }

  if (input.specificImpulseS <= 0) {
    throw new Error("Specific impulse must be greater than 0.");
  }

  if (!Number.isFinite(input.thrustN)) {
    throw new Error("Thrust must be finite.");
  }

  if (input.thrustN <= 0) {
    throw new Error("Thrust must be greater than 0.");
  }

  const effectiveExhaustVelocityMps = input.specificImpulseS * STANDARD_GRAVITY_MPS2;
  const massFlowKgS = input.thrustN / effectiveExhaustVelocityMps;
  const jetPowerW = 0.5 * massFlowKgS * effectiveExhaustVelocityMps ** 2;

  return {
    specificImpulseS: input.specificImpulseS,
    thrustN: input.thrustN,
    effectiveExhaustVelocityMps,
    massFlowKgS,
    jetPowerW,
  };
}

export const effectiveExhaustVelocityTools: ToolManifest = {
  toolKey: "effective-exhaust-velocity",
  tags: ["rocket", "specific-impulse", "exhaust-velocity"],
  operations: [
    {
      operation: "calculateEffectiveExhaustVelocity",
      description: "Convert rocket specific impulse into effective exhaust velocity, mass flow, and thrust power.",
      inputSchema: z.object({
        specificImpulseS: z.number().gt(0),
        thrustN: z.number().gt(0),
      }),
      execute: (input) => calculateEffectiveExhaustVelocity(input),
    },
  ],
};
