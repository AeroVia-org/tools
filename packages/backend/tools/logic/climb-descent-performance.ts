import { z } from "zod";
import type { ToolManifest } from "../types";

const MPS_TO_FPM = 196.8503937007874;
const RAD_TO_DEG = 180 / Math.PI;

export interface ClimbPerformanceInput {
  thrustN: number;
  dragN: number;
  trueAirspeedMps: number;
  weightN: number;
}

export interface ClimbPerformanceResult {
  thrustN: number;
  dragN: number;
  trueAirspeedMps: number;
  weightN: number;
  excessThrustN: number;
  excessThrustRatio: number;
  rateOfClimbMps: number;
  rateOfClimbFpm: number;
  climbAngleDeg: number;
  specificExcessPowerMps: number;
  isClimbing: boolean;
}

export interface GlidePerformanceInput {
  altitudeM: number;
  liftToDragRatio: number;
  glideSpeedMps?: number;
}

export interface GlidePerformanceResult {
  altitudeM: number;
  liftToDragRatio: number;
  glideSpeedMps: number | null;
  glideDistanceM: number;
  glideDistanceKm: number;
  glideAngleDeg: number;
  sinkRateMps: number | null;
  sinkRateFpm: number | null;
  timeAloftSeconds: number | null;
  timeAloftMinutes: number | null;
}

export interface TimeToClimbInput {
  altitudeGainM: number;
  rateOfClimbMps: number;
}

export interface TimeToClimbResult {
  altitudeGainM: number;
  rateOfClimbMps: number;
  timeSeconds: number;
  timeMinutes: number;
}

function assertPositive(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
}

function assertNonNegative(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a finite non-negative number.`);
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function calculateClimbPerformance(input: ClimbPerformanceInput): ClimbPerformanceResult {
  const { thrustN, dragN, trueAirspeedMps, weightN } = input;

  assertNonNegative(thrustN, "Thrust");
  assertNonNegative(dragN, "Drag");
  assertPositive(trueAirspeedMps, "True airspeed");
  assertPositive(weightN, "Weight");

  const excessThrustN = thrustN - dragN;
  const excessThrustRatio = excessThrustN / weightN;
  const rateOfClimbMps = excessThrustRatio * trueAirspeedMps;
  const climbAngleDeg = Math.asin(clamp(excessThrustRatio, -1, 1)) * RAD_TO_DEG;

  return {
    thrustN,
    dragN,
    trueAirspeedMps,
    weightN,
    excessThrustN,
    excessThrustRatio,
    rateOfClimbMps,
    rateOfClimbFpm: rateOfClimbMps * MPS_TO_FPM,
    climbAngleDeg,
    specificExcessPowerMps: rateOfClimbMps,
    isClimbing: rateOfClimbMps > 0,
  };
}

export function calculateGlidePerformance(input: GlidePerformanceInput): GlidePerformanceResult {
  const { altitudeM, liftToDragRatio, glideSpeedMps } = input;

  assertNonNegative(altitudeM, "Altitude");
  assertPositive(liftToDragRatio, "Lift-to-drag ratio");
  if (glideSpeedMps !== undefined) {
    assertPositive(glideSpeedMps, "Glide speed");
  }

  const glideDistanceM = altitudeM * liftToDragRatio;
  const glideAngleRad = Math.atan(1 / liftToDragRatio);
  const sinkRateMps = glideSpeedMps === undefined ? null : glideSpeedMps * Math.sin(glideAngleRad);
  const timeAloftSeconds = sinkRateMps === null || sinkRateMps === 0 ? null : altitudeM / sinkRateMps;

  return {
    altitudeM,
    liftToDragRatio,
    glideSpeedMps: glideSpeedMps ?? null,
    glideDistanceM,
    glideDistanceKm: glideDistanceM / 1000,
    glideAngleDeg: glideAngleRad * RAD_TO_DEG,
    sinkRateMps,
    sinkRateFpm: sinkRateMps === null ? null : sinkRateMps * MPS_TO_FPM,
    timeAloftSeconds,
    timeAloftMinutes: timeAloftSeconds === null ? null : timeAloftSeconds / 60,
  };
}

export function calculateTimeToClimb(input: TimeToClimbInput): TimeToClimbResult {
  const { altitudeGainM, rateOfClimbMps } = input;

  assertNonNegative(altitudeGainM, "Altitude gain");
  assertPositive(rateOfClimbMps, "Rate of climb");

  const timeSeconds = altitudeGainM / rateOfClimbMps;

  return {
    altitudeGainM,
    rateOfClimbMps,
    timeSeconds,
    timeMinutes: timeSeconds / 60,
  };
}

export const climbDescentPerformanceTools: ToolManifest = {
  toolKey: "climb-descent-performance",
  tags: ["aircraft", "climb", "descent", "glide", "performance"],
  operations: [
    {
      operation: "calculateClimbPerformance",
      description: "Compute climb rate, climb angle, and specific excess power from excess thrust.",
      inputSchema: z.object({
        thrustN: z.number().nonnegative(),
        dragN: z.number().nonnegative(),
        trueAirspeedMps: z.number().positive(),
        weightN: z.number().positive(),
      }),
      execute: (input) => calculateClimbPerformance(input),
    },
    {
      operation: "calculateGlidePerformance",
      description: "Compute ideal power-off glide distance, glide angle, and sink rate from altitude and L/D.",
      inputSchema: z.object({
        altitudeM: z.number().nonnegative(),
        liftToDragRatio: z.number().positive(),
        glideSpeedMps: z.number().positive().optional(),
      }),
      execute: (input) => calculateGlidePerformance(input),
    },
    {
      operation: "calculateTimeToClimb",
      description: "Compute time required to climb a specified altitude increment at constant climb rate.",
      inputSchema: z.object({
        altitudeGainM: z.number().nonnegative(),
        rateOfClimbMps: z.number().positive(),
      }),
      execute: (input) => calculateTimeToClimb(input),
    },
  ],
};
