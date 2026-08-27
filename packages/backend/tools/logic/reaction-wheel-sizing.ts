import { z } from "zod";
import type { ToolManifest } from "../types";

export interface ReactionWheelSizingResult {
  controlTorqueNm: number;
  torqueDurationS: number;
  maximumWheelSpeedRpm: number;
  momentumMarginPercent: number;
  angularImpulseNms: number;
  momentumMarginFactor: number;
  momentumMarginNms: number;
  requiredMomentumNms: number;
  wheelSpeedRadS: number;
  requiredWheelInertiaKgM2: number;
  storedEnergyJ: number;
  storedEnergyWh: number;
  momentumBuildSamples: Array<{
    timeS: number;
    commandedMomentumNms: number;
  }>;
}

export function calculateReactionWheelSizing(input: {
  controlTorqueNm: number;
  torqueDurationS: number;
  maximumWheelSpeedRpm: number;
  momentumMarginPercent: number;
}): ReactionWheelSizingResult {
  if (!Number.isFinite(input.controlTorqueNm)) {
    throw new Error("Control torque must be finite.");
  }

  if (input.controlTorqueNm <= 0) {
    throw new Error("Control torque must be greater than 0.");
  }

  if (!Number.isFinite(input.torqueDurationS)) {
    throw new Error("Torque duration must be finite.");
  }

  if (input.torqueDurationS <= 0) {
    throw new Error("Torque duration must be greater than 0.");
  }

  if (!Number.isFinite(input.maximumWheelSpeedRpm)) {
    throw new Error("Maximum wheel speed must be finite.");
  }

  if (input.maximumWheelSpeedRpm <= 0) {
    throw new Error("Maximum wheel speed must be greater than 0.");
  }

  if (!Number.isFinite(input.momentumMarginPercent)) {
    throw new Error("Momentum margin must be finite.");
  }

  if (input.momentumMarginPercent < 0) {
    throw new Error("Momentum margin must be at least 0.");
  }

  const angularImpulseNms = input.controlTorqueNm * input.torqueDurationS;
  const momentumMarginFactor = 1 + input.momentumMarginPercent / 100;
  const requiredMomentumNms = angularImpulseNms * momentumMarginFactor;
  const momentumMarginNms = requiredMomentumNms - angularImpulseNms;
  const wheelSpeedRadS = (input.maximumWheelSpeedRpm * 2 * Math.PI) / 60;
  const requiredWheelInertiaKgM2 = requiredMomentumNms / wheelSpeedRadS;
  const storedEnergyJ = 0.5 * requiredWheelInertiaKgM2 * wheelSpeedRadS ** 2;
  const storedEnergyWh = storedEnergyJ / 3600;
  const momentumBuildSamples = Array.from({ length: 9 }, (_, index) => {
    const timeS = (index / 8) * input.torqueDurationS;

    return {
      timeS,
      commandedMomentumNms: input.controlTorqueNm * timeS,
    };
  });

  return {
    controlTorqueNm: input.controlTorqueNm,
    torqueDurationS: input.torqueDurationS,
    maximumWheelSpeedRpm: input.maximumWheelSpeedRpm,
    momentumMarginPercent: input.momentumMarginPercent,
    angularImpulseNms,
    momentumMarginFactor,
    momentumMarginNms,
    requiredMomentumNms,
    wheelSpeedRadS,
    requiredWheelInertiaKgM2,
    storedEnergyJ,
    storedEnergyWh,
    momentumBuildSamples,
  };
}

export const reactionWheelSizingTools: ToolManifest = {
  toolKey: "reaction-wheel-sizing",
  tags: ["spacecraft", "attitude-control", "reaction-wheel"],
  operations: [
    {
      operation: "calculateReactionWheelSizing",
      description:
        "Estimate reaction-wheel angular momentum storage, wheel inertia, and kinetic energy for an attitude slew torque.",
      inputSchema: z.object({
        controlTorqueNm: z.number().finite().gt(0),
        torqueDurationS: z.number().finite().gt(0),
        maximumWheelSpeedRpm: z.number().finite().gt(0),
        momentumMarginPercent: z.number().finite().min(0),
      }),
      execute: (input) => calculateReactionWheelSizing(input),
    },
  ],
};
