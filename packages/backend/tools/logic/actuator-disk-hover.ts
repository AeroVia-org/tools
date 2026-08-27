import { z } from "zod";
import type { ToolManifest } from "../types";

export interface ActuatorDiskHoverResult {
  thrustN: number;
  rotorDiameterM: number;
  densityKgM3: number;
  figureOfMerit: number;
  diskAreaM2: number;
  diskLoadingNm2: number;
  inducedVelocityMps: number;
  idealPowerW: number;
  actualPowerW: number;
}

export function calculateActuatorDiskHover(input: {
  thrustN: number;
  rotorDiameterM: number;
  densityKgM3: number;
  figureOfMerit: number;
}): ActuatorDiskHoverResult {
  if (!Number.isFinite(input.thrustN)) {
    throw new Error("Required thrust must be finite.");
  }

  if (input.thrustN <= 0) {
    throw new Error("Required thrust must be greater than 0.");
  }

  if (!Number.isFinite(input.rotorDiameterM)) {
    throw new Error("Rotor diameter must be finite.");
  }

  if (input.rotorDiameterM <= 0) {
    throw new Error("Rotor diameter must be greater than 0.");
  }

  if (!Number.isFinite(input.densityKgM3)) {
    throw new Error("Air density must be finite.");
  }

  if (input.densityKgM3 <= 0) {
    throw new Error("Air density must be greater than 0.");
  }

  if (!Number.isFinite(input.figureOfMerit)) {
    throw new Error("Figure of merit must be finite.");
  }

  if (input.figureOfMerit <= 0) {
    throw new Error("Figure of merit must be greater than 0.");
  }

  if (input.figureOfMerit > 1) {
    throw new Error("Figure of merit must be no more than 1.");
  }

  const diskAreaM2 = Math.PI * (input.rotorDiameterM / 2) ** 2;
  const diskLoadingNm2 = input.thrustN / diskAreaM2;
  const inducedVelocityMps = Math.sqrt(input.thrustN / (2 * input.densityKgM3 * diskAreaM2));
  const idealPowerW = input.thrustN * inducedVelocityMps;
  const actualPowerW = idealPowerW / input.figureOfMerit;

  return {
    thrustN: input.thrustN,
    rotorDiameterM: input.rotorDiameterM,
    densityKgM3: input.densityKgM3,
    figureOfMerit: input.figureOfMerit,
    diskAreaM2,
    diskLoadingNm2,
    inducedVelocityMps,
    idealPowerW,
    actualPowerW,
  };
}

export const actuatorDiskHoverTools: ToolManifest = {
  toolKey: "actuator-disk-hover",
  tags: ["propulsion", "rotor", "hover", "momentum-theory"],
  operations: [
    {
      operation: "calculateActuatorDiskHover",
      description: "Estimate induced velocity, ideal hover power, and disk loading from momentum theory.",
      inputSchema: z.object({
        thrustN: z.number().gt(0),
        rotorDiameterM: z.number().gt(0),
        densityKgM3: z.number().gt(0),
        figureOfMerit: z.number().gt(0).max(1),
      }),
      execute: (input) => calculateActuatorDiskHover(input),
    },
  ],
};
