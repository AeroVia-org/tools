import { z } from "zod";
import type { ToolManifest } from "../types";

const SUTTON_GRAVES_EARTH_SI = 1.7415e-4;

export interface ReentryHeatingResult {
  densityKgM3: number;
  velocityMps: number;
  noseRadiusM: number;
  heatingRateWcm2: number;
  heatingRateWm2: number;
  heatingRateMwM2: number;
}

export function estimateSuttonGravesHeating(input: {
  densityKgM3: number;
  velocityMps: number;
  noseRadiusM: number;
}): ReentryHeatingResult {
  if (!Number.isFinite(input.densityKgM3) || input.densityKgM3 <= 0) {
    throw new Error("Density must be positive.");
  }

  if (!Number.isFinite(input.velocityMps) || input.velocityMps <= 0) {
    throw new Error("Velocity must be positive.");
  }

  if (!Number.isFinite(input.noseRadiusM) || input.noseRadiusM <= 0) {
    throw new Error("Nose radius must be positive.");
  }

  const heatingRateWm2 =
    SUTTON_GRAVES_EARTH_SI * Math.sqrt(input.densityKgM3 / input.noseRadiusM) * input.velocityMps ** 3;
  const heatingRateWcm2 = heatingRateWm2 / 10000;

  return {
    densityKgM3: input.densityKgM3,
    velocityMps: input.velocityMps,
    noseRadiusM: input.noseRadiusM,
    heatingRateWcm2,
    heatingRateWm2,
    heatingRateMwM2: heatingRateWm2 / 1_000_000,
  };
}

export const reentryHeatingCorridorTools: ToolManifest = {
  toolKey: "reentry-heating-corridor",
  tags: ["orbital-mechanics", "reentry", "heating", "sutton-graves", "thermal-protection"],
  operations: [
    {
      operation: "estimateSuttonGravesHeating",
      description: "Estimate stagnation-point convective reentry heating with the Sutton-Graves correlation.",
      inputSchema: z.object({
        densityKgM3: z.number().positive(),
        velocityMps: z.number().positive(),
        noseRadiusM: z.number().positive(),
      }),
      execute: (input) => estimateSuttonGravesHeating(input),
    },
  ],
};
