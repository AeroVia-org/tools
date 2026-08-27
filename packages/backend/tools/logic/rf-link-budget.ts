import { z } from "zod";
import type { ToolManifest } from "../types";

const SPEED_OF_LIGHT_MPS = 299_792_458;
const BOLTZMANN_J_PER_K = 1.380_649e-23;
const DBM_OFFSET = 30;

export interface RfLinkBudgetInput {
  distanceKm: number;
  frequencyMHz: number;
  transmitPowerDbm: number;
  transmitAntennaGainDbi: number;
  receiveAntennaGainDbi: number;
  systemLossDb?: number;
  bandwidthHz: number;
  systemNoiseTemperatureK?: number;
  receiverNoiseFigureDb?: number;
  requiredCnDb?: number;
}

export interface RfLinkBudgetResult {
  distanceKm: number;
  frequencyMHz: number;
  wavelengthM: number;
  freeSpacePathLossDb: number;
  transmitAntennaGainDbi: number;
  receiveAntennaGainDbi: number;
  systemLossDb: number;
  eirpDbm: number;
  receivedPowerDbm: number;
  noisePowerDbm: number;
  carrierToNoiseDb: number;
  requiredCnDb: number;
  linkMarginDb: number;
  bandwidthHz: number;
  systemNoiseTemperatureK: number;
  receiverNoiseFigureDb: number;
  shannonCapacityBps: number;
}

function ensurePositive(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
}

function ensureFinite(value: number, label: string) {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
}

export function calculateRfLinkBudget(input: RfLinkBudgetInput): RfLinkBudgetResult {
  ensurePositive(input.distanceKm, "Distance");
  ensurePositive(input.frequencyMHz, "Frequency");
  ensurePositive(input.bandwidthHz, "Bandwidth");
  ensureFinite(input.transmitPowerDbm, "Transmit power");
  ensureFinite(input.transmitAntennaGainDbi, "Transmit antenna gain");
  ensureFinite(input.receiveAntennaGainDbi, "Receive antenna gain");

  const systemLossDb = input.systemLossDb ?? 0;
  const systemNoiseTemperatureK = input.systemNoiseTemperatureK ?? 290;
  const receiverNoiseFigureDb = input.receiverNoiseFigureDb ?? 0;
  const requiredCnDb = input.requiredCnDb ?? 10;

  if (!Number.isFinite(systemLossDb) || systemLossDb < 0) {
    throw new Error("System loss must be a finite non-negative number.");
  }
  ensurePositive(systemNoiseTemperatureK, "System noise temperature");
  if (!Number.isFinite(receiverNoiseFigureDb) || receiverNoiseFigureDb < 0) {
    throw new Error("Receiver noise figure must be a finite non-negative number.");
  }
  ensureFinite(requiredCnDb, "Required C/N");

  const distanceM = input.distanceKm * 1_000;
  const frequencyHz = input.frequencyMHz * 1_000_000;
  const wavelengthM = SPEED_OF_LIGHT_MPS / frequencyHz;
  const freeSpacePathLossDb = 20 * Math.log10((4 * Math.PI * distanceM) / wavelengthM);
  const eirpDbm = input.transmitPowerDbm + input.transmitAntennaGainDbi;
  const receivedPowerDbm = eirpDbm + input.receiveAntennaGainDbi - freeSpacePathLossDb - systemLossDb;
  const thermalNoiseW = BOLTZMANN_J_PER_K * systemNoiseTemperatureK * input.bandwidthHz;
  const noisePowerDbm = 10 * Math.log10(thermalNoiseW) + DBM_OFFSET + receiverNoiseFigureDb;
  const carrierToNoiseDb = receivedPowerDbm - noisePowerDbm;
  const linkMarginDb = carrierToNoiseDb - requiredCnDb;
  const snrLinear = 10 ** (carrierToNoiseDb / 10);

  return {
    distanceKm: input.distanceKm,
    frequencyMHz: input.frequencyMHz,
    wavelengthM,
    freeSpacePathLossDb,
    transmitAntennaGainDbi: input.transmitAntennaGainDbi,
    receiveAntennaGainDbi: input.receiveAntennaGainDbi,
    systemLossDb,
    eirpDbm,
    receivedPowerDbm,
    noisePowerDbm,
    carrierToNoiseDb,
    requiredCnDb,
    linkMarginDb,
    bandwidthHz: input.bandwidthHz,
    systemNoiseTemperatureK,
    receiverNoiseFigureDb,
    shannonCapacityBps: input.bandwidthHz * Math.log2(1 + snrLinear),
  };
}

export const rfLinkBudgetTools: ToolManifest = {
  toolKey: "rf-link-budget",
  tags: ["communications", "rf", "link-budget", "friis", "snr", "shannon"],
  operations: [
    {
      operation: "calculateRfLinkBudget",
      description: "Calculate a one-way RF link budget with free-space loss, received power, C/N, and margin.",
      inputSchema: z.object({
        distanceKm: z.number().positive(),
        frequencyMHz: z.number().positive(),
        transmitPowerDbm: z.number(),
        transmitAntennaGainDbi: z.number(),
        receiveAntennaGainDbi: z.number(),
        systemLossDb: z.number().min(0).optional(),
        bandwidthHz: z.number().positive(),
        systemNoiseTemperatureK: z.number().positive().optional(),
        receiverNoiseFigureDb: z.number().min(0).optional(),
        requiredCnDb: z.number().optional(),
      }),
      execute: (input) => calculateRfLinkBudget(input),
    },
  ],
};
