import { z } from "zod";
import type { ToolManifest } from "../types";

const SPEED_OF_LIGHT_MPS = 299_792_458;
const DBM_TO_W_OFFSET = 30;

export interface FreeSpacePathLossResult {
  distanceKm: number;
  frequencyMHz: number;
  distanceM: number;
  frequencyHz: number;
  wavelengthM: number;
  pathLossDb: number;
  receivedPowerDbm: number | null;
  receivedPowerW: number | null;
}

const ensurePositive = (value: number, label: string) => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
};

export function dbmToW(valueDbm: number): number {
  if (!Number.isFinite(valueDbm)) {
    throw new Error("Power in dBm must be finite.");
  }

  return 10 ** ((valueDbm - DBM_TO_W_OFFSET) / 10);
}

export function calculateFreeSpacePathLoss(input: {
  distanceKm: number;
  frequencyMHz: number;
  transmitPowerDbm?: number;
  transmitAntennaGainDbi?: number;
  receiveAntennaGainDbi?: number;
  systemLossDb?: number;
}): FreeSpacePathLossResult {
  ensurePositive(input.distanceKm, "Distance");
  ensurePositive(input.frequencyMHz, "Frequency");

  const transmitAntennaGainDbi = input.transmitAntennaGainDbi ?? 0;
  const receiveAntennaGainDbi = input.receiveAntennaGainDbi ?? 0;
  const systemLossDb = input.systemLossDb ?? 0;

  if (!Number.isFinite(transmitAntennaGainDbi)) {
    throw new Error("Transmit antenna gain must be finite.");
  }

  if (!Number.isFinite(receiveAntennaGainDbi)) {
    throw new Error("Receive antenna gain must be finite.");
  }

  if (!Number.isFinite(systemLossDb) || systemLossDb < 0) {
    throw new Error("System loss must be a finite non-negative number.");
  }

  if (input.transmitPowerDbm !== undefined && !Number.isFinite(input.transmitPowerDbm)) {
    throw new Error("Transmit power must be finite when provided.");
  }

  const distanceM = input.distanceKm * 1_000;
  const frequencyHz = input.frequencyMHz * 1_000_000;
  const wavelengthM = SPEED_OF_LIGHT_MPS / frequencyHz;
  const pathLossDb = 20 * Math.log10((4 * Math.PI * distanceM) / wavelengthM);
  const receivedPowerDbm =
    input.transmitPowerDbm === undefined
      ? null
      : input.transmitPowerDbm + transmitAntennaGainDbi + receiveAntennaGainDbi - pathLossDb - systemLossDb;

  return {
    distanceKm: input.distanceKm,
    frequencyMHz: input.frequencyMHz,
    distanceM,
    frequencyHz,
    wavelengthM,
    pathLossDb,
    receivedPowerDbm,
    receivedPowerW: receivedPowerDbm === null ? null : dbmToW(receivedPowerDbm),
  };
}

export const freeSpacePathLossTools: ToolManifest = {
  toolKey: "free-space-path-loss",
  tags: ["communications", "rf", "link-budget", "friis", "path-loss"],
  operations: [
    {
      operation: "calculateFreeSpacePathLoss",
      description: "Calculate free-space path loss and optional received power for an ideal line-of-sight RF link.",
      inputSchema: z.object({
        distanceKm: z.number().positive(),
        frequencyMHz: z.number().positive(),
        transmitPowerDbm: z.number().optional(),
        transmitAntennaGainDbi: z.number().optional(),
        receiveAntennaGainDbi: z.number().optional(),
        systemLossDb: z.number().min(0).optional(),
      }),
      execute: (input) => calculateFreeSpacePathLoss(input),
    },
  ],
};
