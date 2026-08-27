import { z } from "zod";
import type { ToolManifest } from "../types";

const EARTH_MU_KM3_S2 = 398600.4418;

export interface BiEllipticTransferInput {
  initialRadiusKm: number;
  finalRadiusKm: number;
  transferApoapsisRadiusKm: number;
  gravitationalParameterKm3S2?: number;
}

export interface BiEllipticTransferResult {
  initialRadiusKm: number;
  finalRadiusKm: number;
  transferApoapsisRadiusKm: number;
  gravitationalParameterKm3S2: number;
  firstTransferSemiMajorAxisKm: number;
  secondTransferSemiMajorAxisKm: number;
  firstBurnDeltaVKms: number;
  secondBurnDeltaVKms: number;
  thirdBurnDeltaVKms: number;
  totalDeltaVKms: number;
  totalDeltaVMs: number;
  transferTimeSeconds: number;
  transferTimeHours: number;
  hohmannDeltaVKms: number;
  deltaVComparedWithHohmannKms: number;
  isLowerDeltaVThanHohmann: boolean;
}

function ensurePositive(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
}

const circularVelocity = (mu: number, radiusKm: number) => Math.sqrt(mu / radiusKm);
const orbitVelocity = (mu: number, radiusKm: number, semiMajorAxisKm: number) =>
  Math.sqrt(mu * (2 / radiusKm - 1 / semiMajorAxisKm));
const halfPeriodSeconds = (mu: number, semiMajorAxisKm: number) => Math.PI * Math.sqrt(semiMajorAxisKm ** 3 / mu);

function calculateHohmannDeltaV(mu: number, initialRadiusKm: number, finalRadiusKm: number) {
  const semiMajorAxisKm = (initialRadiusKm + finalRadiusKm) / 2;
  const initialCircularKms = circularVelocity(mu, initialRadiusKm);
  const finalCircularKms = circularVelocity(mu, finalRadiusKm);
  const transferAtInitialKms = orbitVelocity(mu, initialRadiusKm, semiMajorAxisKm);
  const transferAtFinalKms = orbitVelocity(mu, finalRadiusKm, semiMajorAxisKm);

  return Math.abs(transferAtInitialKms - initialCircularKms) + Math.abs(finalCircularKms - transferAtFinalKms);
}

export function calculateBiEllipticTransfer(input: BiEllipticTransferInput): BiEllipticTransferResult {
  const gravitationalParameterKm3S2 = input.gravitationalParameterKm3S2 ?? EARTH_MU_KM3_S2;

  ensurePositive(input.initialRadiusKm, "Initial radius");
  ensurePositive(input.finalRadiusKm, "Final radius");
  ensurePositive(input.transferApoapsisRadiusKm, "Transfer apoapsis radius");
  ensurePositive(gravitationalParameterKm3S2, "Gravitational parameter");

  const maximumEndpointRadius = Math.max(input.initialRadiusKm, input.finalRadiusKm);
  if (input.transferApoapsisRadiusKm <= maximumEndpointRadius) {
    throw new Error("Transfer apoapsis radius must be larger than both endpoint orbit radii.");
  }

  const firstTransferSemiMajorAxisKm = (input.initialRadiusKm + input.transferApoapsisRadiusKm) / 2;
  const secondTransferSemiMajorAxisKm = (input.finalRadiusKm + input.transferApoapsisRadiusKm) / 2;
  const initialCircularKms = circularVelocity(gravitationalParameterKm3S2, input.initialRadiusKm);
  const finalCircularKms = circularVelocity(gravitationalParameterKm3S2, input.finalRadiusKm);
  const firstTransferAtInitialKms = orbitVelocity(
    gravitationalParameterKm3S2,
    input.initialRadiusKm,
    firstTransferSemiMajorAxisKm,
  );
  const firstTransferAtApoapsisKms = orbitVelocity(
    gravitationalParameterKm3S2,
    input.transferApoapsisRadiusKm,
    firstTransferSemiMajorAxisKm,
  );
  const secondTransferAtApoapsisKms = orbitVelocity(
    gravitationalParameterKm3S2,
    input.transferApoapsisRadiusKm,
    secondTransferSemiMajorAxisKm,
  );
  const secondTransferAtFinalKms = orbitVelocity(
    gravitationalParameterKm3S2,
    input.finalRadiusKm,
    secondTransferSemiMajorAxisKm,
  );
  const firstBurnDeltaVKms = Math.abs(firstTransferAtInitialKms - initialCircularKms);
  const secondBurnDeltaVKms = Math.abs(secondTransferAtApoapsisKms - firstTransferAtApoapsisKms);
  const thirdBurnDeltaVKms = Math.abs(finalCircularKms - secondTransferAtFinalKms);
  const totalDeltaVKms = firstBurnDeltaVKms + secondBurnDeltaVKms + thirdBurnDeltaVKms;
  const hohmannDeltaVKms = calculateHohmannDeltaV(
    gravitationalParameterKm3S2,
    input.initialRadiusKm,
    input.finalRadiusKm,
  );
  const transferTimeSeconds =
    halfPeriodSeconds(gravitationalParameterKm3S2, firstTransferSemiMajorAxisKm) +
    halfPeriodSeconds(gravitationalParameterKm3S2, secondTransferSemiMajorAxisKm);

  return {
    initialRadiusKm: input.initialRadiusKm,
    finalRadiusKm: input.finalRadiusKm,
    transferApoapsisRadiusKm: input.transferApoapsisRadiusKm,
    gravitationalParameterKm3S2,
    firstTransferSemiMajorAxisKm,
    secondTransferSemiMajorAxisKm,
    firstBurnDeltaVKms,
    secondBurnDeltaVKms,
    thirdBurnDeltaVKms,
    totalDeltaVKms,
    totalDeltaVMs: totalDeltaVKms * 1_000,
    transferTimeSeconds,
    transferTimeHours: transferTimeSeconds / 3600,
    hohmannDeltaVKms,
    deltaVComparedWithHohmannKms: totalDeltaVKms - hohmannDeltaVKms,
    isLowerDeltaVThanHohmann: totalDeltaVKms < hohmannDeltaVKms,
  };
}

export const biEllipticTransferTools: ToolManifest = {
  toolKey: "bi-elliptic-transfer",
  tags: ["orbital-mechanics", "transfer", "delta-v", "bi-elliptic", "mission-design"],
  operations: [
    {
      operation: "calculateBiEllipticTransfer",
      description: "Calculate three-impulse bi-elliptic transfer delta-v, transfer time, and Hohmann comparison.",
      inputSchema: z.object({
        initialRadiusKm: z.number().positive(),
        finalRadiusKm: z.number().positive(),
        transferApoapsisRadiusKm: z.number().positive(),
        gravitationalParameterKm3S2: z.number().positive().optional(),
      }),
      execute: (input) => calculateBiEllipticTransfer(input),
    },
  ],
};
