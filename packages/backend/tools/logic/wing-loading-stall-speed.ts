import { z } from "zod";
import type { ToolManifest } from "../types";

const STANDARD_GRAVITY_MPS2 = 9.80665;
const MPS_TO_KT = 1.9438444924406;

export interface WingLoadingStallSpeedResult {
  aircraftMassKg: number;
  wingAreaM2: number;
  densityKgM3: number;
  maximumLiftCoefficient: number;
  speedFactor: number;
  weightN: number;
  wingLoadingNm2: number;
  wingLoadingKgM2: number;
  stallSpeedMps: number;
  stallSpeedKt: number;
  operatingSpeedMps: number;
  operatingSpeedKt: number;
}

export function calculateWingLoadingStallSpeed(input: {
  aircraftMassKg: number;
  wingAreaM2: number;
  densityKgM3: number;
  maximumLiftCoefficient: number;
  speedFactor: number;
}): WingLoadingStallSpeedResult {
  if (!Number.isFinite(input.aircraftMassKg)) {
    throw new Error("Aircraft mass must be finite.");
  }

  if (input.aircraftMassKg <= 0) {
    throw new Error("Aircraft mass must be greater than 0.");
  }

  if (!Number.isFinite(input.wingAreaM2)) {
    throw new Error("Wing area must be finite.");
  }

  if (input.wingAreaM2 <= 0) {
    throw new Error("Wing area must be greater than 0.");
  }

  if (!Number.isFinite(input.densityKgM3)) {
    throw new Error("Air density must be finite.");
  }

  if (input.densityKgM3 <= 0) {
    throw new Error("Air density must be greater than 0.");
  }

  if (!Number.isFinite(input.maximumLiftCoefficient)) {
    throw new Error("Maximum lift coefficient must be finite.");
  }

  if (input.maximumLiftCoefficient <= 0) {
    throw new Error("Maximum lift coefficient must be greater than 0.");
  }

  if (!Number.isFinite(input.speedFactor)) {
    throw new Error("Operating speed factor must be finite.");
  }

  if (input.speedFactor <= 1) {
    throw new Error("Operating speed factor must be greater than 1.");
  }

  const weightN = input.aircraftMassKg * STANDARD_GRAVITY_MPS2;
  const wingLoadingNm2 = weightN / input.wingAreaM2;
  const wingLoadingKgM2 = input.aircraftMassKg / input.wingAreaM2;
  const stallSpeedMps = Math.sqrt(
    (2 * weightN) / (input.densityKgM3 * input.wingAreaM2 * input.maximumLiftCoefficient),
  );
  const operatingSpeedMps = input.speedFactor * stallSpeedMps;

  return {
    aircraftMassKg: input.aircraftMassKg,
    wingAreaM2: input.wingAreaM2,
    densityKgM3: input.densityKgM3,
    maximumLiftCoefficient: input.maximumLiftCoefficient,
    speedFactor: input.speedFactor,
    weightN,
    wingLoadingNm2,
    wingLoadingKgM2,
    stallSpeedMps,
    stallSpeedKt: stallSpeedMps * MPS_TO_KT,
    operatingSpeedMps,
    operatingSpeedKt: operatingSpeedMps * MPS_TO_KT,
  };
}

export const wingLoadingStallSpeedTools: ToolManifest = {
  toolKey: "wing-loading-stall-speed",
  tags: ["aircraft", "stall", "wing-loading", "performance"],
  operations: [
    {
      operation: "calculateWingLoadingStallSpeed",
      description:
        "Size wing loading and stall speed from aircraft mass, wing area, density, and maximum lift coefficient.",
      inputSchema: z.object({
        aircraftMassKg: z.number().gt(0),
        wingAreaM2: z.number().gt(0),
        densityKgM3: z.number().gt(0),
        maximumLiftCoefficient: z.number().gt(0),
        speedFactor: z.number().gt(1),
      }),
      execute: (input) => calculateWingLoadingStallSpeed(input),
    },
  ],
};
