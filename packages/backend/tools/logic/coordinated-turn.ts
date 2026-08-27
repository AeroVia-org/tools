import { z } from "zod";
import type { ToolManifest } from "../types";

const STANDARD_GRAVITY_MPS2 = 9.80665;
const KNOT_TO_MPS = 0.514444;
const METER_TO_FOOT = 3.280839895;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const STANDARD_RATE_DEG_PER_SECOND = 3;

export interface CoordinatedTurnResult {
  trueAirspeedKt: number;
  trueAirspeedMps: number;
  bankAngleDeg: number;
  bankAngleRad: number;
  turnRateDegPerSecond: number;
  turnRateRadPerSecond: number;
  turnRadiusM: number;
  turnRadiusFt: number;
  loadFactor: number;
  stallSpeedMultiplier: number;
  timeFor360Seconds: number;
  standardRateBankAngleDeg: number;
}

export function calculateCoordinatedTurn(trueAirspeedKt: number, bankAngleDeg: number): CoordinatedTurnResult {
  if (!Number.isFinite(trueAirspeedKt) || trueAirspeedKt <= 0) {
    throw new Error("True airspeed must be positive.");
  }

  if (!Number.isFinite(bankAngleDeg) || bankAngleDeg <= 0 || bankAngleDeg >= 89) {
    throw new Error("Bank angle must be greater than 0 degrees and less than 89 degrees.");
  }

  const trueAirspeedMps = trueAirspeedKt * KNOT_TO_MPS;
  const bankAngleRad = bankAngleDeg * DEG_TO_RAD;
  const turnRateRadPerSecond = (STANDARD_GRAVITY_MPS2 * Math.tan(bankAngleRad)) / trueAirspeedMps;
  const turnRateDegPerSecond = turnRateRadPerSecond * RAD_TO_DEG;
  const turnRadiusM = trueAirspeedMps / turnRateRadPerSecond;
  const turnRadiusFt = turnRadiusM * METER_TO_FOOT;
  const loadFactor = 1 / Math.cos(bankAngleRad);
  const stallSpeedMultiplier = Math.sqrt(loadFactor);
  const timeFor360Seconds = 360 / turnRateDegPerSecond;
  const standardRateBankAngleDeg =
    Math.atan((STANDARD_RATE_DEG_PER_SECOND * DEG_TO_RAD * trueAirspeedMps) / STANDARD_GRAVITY_MPS2) * RAD_TO_DEG;

  return {
    trueAirspeedKt,
    trueAirspeedMps,
    bankAngleDeg,
    bankAngleRad,
    turnRateDegPerSecond,
    turnRateRadPerSecond,
    turnRadiusM,
    turnRadiusFt,
    loadFactor,
    stallSpeedMultiplier,
    timeFor360Seconds,
    standardRateBankAngleDeg,
  };
}

export const coordinatedTurnCalculatorTools: ToolManifest = {
  toolKey: "coordinated-turn",
  tags: ["flight-mechanics", "turn-performance", "bank-angle", "load-factor"],
  operations: [
    {
      operation: "calculateCoordinatedTurn",
      description: "Calculate level coordinated turn radius, rate, load factor, and standard-rate bank angle.",
      inputSchema: z.object({
        trueAirspeedKt: z.number().positive(),
        bankAngleDeg: z.number().gt(0).lt(89),
      }),
      execute: (input) => calculateCoordinatedTurn(input.trueAirspeedKt, input.bankAngleDeg),
    },
  ],
};
