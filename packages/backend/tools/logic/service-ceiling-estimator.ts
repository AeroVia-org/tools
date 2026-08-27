import { z } from "zod";
import type { ToolManifest } from "../types";

const M_TO_FT = 3.2808398950131;

export interface ServiceCeilingEstimatorResult {
  seaLevelRateOfClimbMps: number;
  serviceCeilingRateMps: number;
  climbRateLossPer1000m: number;
  serviceCeilingM: number;
  serviceCeilingFt: number;
  absoluteCeilingM: number;
  absoluteCeilingFt: number;
}

export function calculateServiceCeilingEstimator(input: {
  seaLevelRateOfClimbMps: number;
  serviceCeilingRateMps: number;
  climbRateLossPer1000m: number;
}): ServiceCeilingEstimatorResult {
  if (!Number.isFinite(input.seaLevelRateOfClimbMps)) {
    throw new Error("Sea-level climb rate must be finite.");
  }

  if (input.seaLevelRateOfClimbMps <= 0) {
    throw new Error("Sea-level climb rate must be greater than 0.");
  }

  if (!Number.isFinite(input.serviceCeilingRateMps)) {
    throw new Error("Ceiling climb-rate threshold must be finite.");
  }

  if (input.serviceCeilingRateMps <= 0) {
    throw new Error("Ceiling climb-rate threshold must be greater than 0.");
  }

  if (!Number.isFinite(input.climbRateLossPer1000m)) {
    throw new Error("Climb-rate loss must be finite.");
  }

  if (input.climbRateLossPer1000m <= 0) {
    throw new Error("Climb-rate loss must be greater than 0.");
  }

  if (input.serviceCeilingRateMps >= input.seaLevelRateOfClimbMps) {
    throw new Error("Ceiling threshold must be below sea-level climb rate.");
  }

  const serviceCeilingM =
    ((input.seaLevelRateOfClimbMps - input.serviceCeilingRateMps) / input.climbRateLossPer1000m) * 1000;
  const absoluteCeilingM = (input.seaLevelRateOfClimbMps / input.climbRateLossPer1000m) * 1000;

  return {
    seaLevelRateOfClimbMps: input.seaLevelRateOfClimbMps,
    serviceCeilingRateMps: input.serviceCeilingRateMps,
    climbRateLossPer1000m: input.climbRateLossPer1000m,
    serviceCeilingM,
    serviceCeilingFt: serviceCeilingM * M_TO_FT,
    absoluteCeilingM,
    absoluteCeilingFt: absoluteCeilingM * M_TO_FT,
  };
}

export const serviceCeilingEstimatorTools: ToolManifest = {
  toolKey: "service-ceiling-estimator",
  tags: ["aircraft", "climb", "service-ceiling"],
  operations: [
    {
      operation: "calculateServiceCeilingEstimator",
      description: "Estimate service ceiling from sea-level climb rate and climb-rate lapse with altitude.",
      inputSchema: z.object({
        seaLevelRateOfClimbMps: z.number().gt(0),
        serviceCeilingRateMps: z.number().gt(0),
        climbRateLossPer1000m: z.number().gt(0),
      }),
      execute: (input) => calculateServiceCeilingEstimator(input),
    },
  ],
};
