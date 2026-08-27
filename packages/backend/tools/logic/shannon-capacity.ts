import { z } from "zod";
import type { ToolManifest } from "../types";

const DB_PER_DECADE = 10;

export interface ShannonCapacityResult {
  bandwidthHz: number;
  snrDb: number;
  snrLinear: number;
  capacityBps: number;
  capacityKbps: number;
  capacityMbps: number;
  capacityGbps: number;
  spectralEfficiencyBpsPerHz: number;
  requiredEbN0Linear: number;
  requiredEbN0Db: number;
}

const ensurePositive = (value: number, label: string) => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
};

export function dbToLinear(valueDb: number): number {
  if (!Number.isFinite(valueDb)) {
    throw new Error("Decibel value must be finite.");
  }

  return 10 ** (valueDb / DB_PER_DECADE);
}

export function linearToDb(value: number): number {
  ensurePositive(value, "Linear ratio");
  return DB_PER_DECADE * Math.log10(value);
}

export function calculateShannonCapacity(input: { bandwidthHz: number; snrDb: number }): ShannonCapacityResult {
  ensurePositive(input.bandwidthHz, "Bandwidth");

  if (!Number.isFinite(input.snrDb)) {
    throw new Error("SNR must be finite.");
  }

  const snrLinear = dbToLinear(input.snrDb);
  const spectralEfficiencyBpsPerHz = Math.log2(1 + snrLinear);
  const capacityBps = input.bandwidthHz * spectralEfficiencyBpsPerHz;
  const requiredEbN0Linear = snrLinear / spectralEfficiencyBpsPerHz;
  const requiredEbN0Db = linearToDb(requiredEbN0Linear);

  return {
    bandwidthHz: input.bandwidthHz,
    snrDb: input.snrDb,
    snrLinear,
    capacityBps,
    capacityKbps: capacityBps / 1e3,
    capacityMbps: capacityBps / 1e6,
    capacityGbps: capacityBps / 1e9,
    spectralEfficiencyBpsPerHz,
    requiredEbN0Linear,
    requiredEbN0Db,
  };
}

export const shannonCapacityCalculatorTools: ToolManifest = {
  toolKey: "shannon-capacity",
  tags: ["communications", "link-budget", "information-theory", "snr", "capacity"],
  operations: [
    {
      operation: "calculateShannonCapacity",
      description: "Calculate Shannon-Hartley channel capacity from bandwidth and signal-to-noise ratio.",
      inputSchema: z.object({
        bandwidthHz: z.number().positive(),
        snrDb: z.number(),
      }),
      execute: (input) => calculateShannonCapacity(input),
    },
  ],
};
