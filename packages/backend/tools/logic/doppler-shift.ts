import { z } from "zod";
import type { ToolManifest } from "../types";

const SPEED_OF_LIGHT_MPS = 299_792_458;
const NONRELATIVISTIC_LIMIT_FRACTION = 0.01;

export interface DopplerShiftResult {
  transmitFrequencyHz: number;
  radialVelocityMps: number;
  closing: boolean;
  beta: number;
  wavelengthM: number;
  frequencyShiftHz: number;
  frequencyShiftKHz: number;
  receivedFrequencyHz: number;
  receivedFrequencyMHz: number;
  fractionalShiftPpm: number;
}

const ensurePositive = (value: number, label: string) => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
};

export function calculateDopplerShift(input: {
  transmitFrequencyHz: number;
  radialVelocityMps: number;
  closing: boolean;
}): DopplerShiftResult {
  ensurePositive(input.transmitFrequencyHz, "Transmit frequency");

  if (!Number.isFinite(input.radialVelocityMps) || input.radialVelocityMps < 0) {
    throw new Error("Radial velocity must be a finite non-negative number.");
  }

  const betaMagnitude = input.radialVelocityMps / SPEED_OF_LIGHT_MPS;

  if (betaMagnitude >= NONRELATIVISTIC_LIMIT_FRACTION) {
    throw new Error("Use a relativistic Doppler model for radial velocities at or above 1% of light speed.");
  }

  const signedVelocityMps = input.closing ? input.radialVelocityMps : -input.radialVelocityMps;
  const beta = signedVelocityMps / SPEED_OF_LIGHT_MPS;
  const wavelengthM = SPEED_OF_LIGHT_MPS / input.transmitFrequencyHz;
  const frequencyShiftHz = input.transmitFrequencyHz * beta;
  const receivedFrequencyHz = input.transmitFrequencyHz + frequencyShiftHz;

  return {
    transmitFrequencyHz: input.transmitFrequencyHz,
    radialVelocityMps: input.radialVelocityMps,
    closing: input.closing,
    beta,
    wavelengthM,
    frequencyShiftHz,
    frequencyShiftKHz: frequencyShiftHz / 1e3,
    receivedFrequencyHz,
    receivedFrequencyMHz: receivedFrequencyHz / 1e6,
    fractionalShiftPpm: beta * 1e6,
  };
}

export const dopplerShiftCalculatorTools: ToolManifest = {
  toolKey: "doppler-shift",
  tags: ["communications", "satellite", "doppler", "rf", "frequency"],
  operations: [
    {
      operation: "calculateDopplerShift",
      description: "Calculate nonrelativistic one-way RF Doppler shift from carrier frequency and radial velocity.",
      inputSchema: z.object({
        transmitFrequencyHz: z.number().positive(),
        radialVelocityMps: z.number().min(0),
        closing: z.boolean(),
      }),
      execute: (input) => calculateDopplerShift(input),
    },
  ],
};
