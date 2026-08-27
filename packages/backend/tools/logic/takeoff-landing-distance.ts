import { z } from "zod";
import type { ToolManifest } from "../types";

export interface TakeoffGroundRollInput {
  stallSpeedMps: number;
  liftoffSpeedFactor: number;
  averageAccelerationMps2: number;
  safetyFactor?: number;
}

export interface TakeoffGroundRollResult {
  stallSpeedMps: number;
  liftoffSpeedFactor: number;
  liftoffSpeedMps: number;
  averageAccelerationMps2: number;
  groundRollM: number;
  requiredRunwayM: number;
  safetyFactor: number;
}

export interface LandingGroundRollInput {
  stallSpeedMps: number;
  approachSpeedFactor: number;
  touchdownSpeedFactor: number;
  averageDecelerationMps2: number;
  safetyFactor?: number;
}

export interface LandingGroundRollResult {
  stallSpeedMps: number;
  approachSpeedFactor: number;
  approachSpeedMps: number;
  touchdownSpeedFactor: number;
  touchdownSpeedMps: number;
  averageDecelerationMps2: number;
  groundRollM: number;
  requiredRunwayM: number;
  safetyFactor: number;
}

export interface RunwayMarginInput {
  availableRunwayM: number;
  requiredRunwayM: number;
}

export interface RunwayMarginResult {
  availableRunwayM: number;
  requiredRunwayM: number;
  marginM: number;
  marginPercent: number;
  isSufficient: boolean;
}

function assertPositive(value: number, label: string) {
  if (value <= 0) {
    throw new Error(`${label} must be positive.`);
  }
}

export function calculateTakeoffGroundRoll(input: TakeoffGroundRollInput): TakeoffGroundRollResult {
  const safetyFactor = input.safetyFactor ?? 1;

  assertPositive(input.stallSpeedMps, "Stall speed");
  assertPositive(input.liftoffSpeedFactor, "Liftoff speed factor");
  assertPositive(input.averageAccelerationMps2, "Average acceleration");
  assertPositive(safetyFactor, "Safety factor");

  const liftoffSpeedMps = input.stallSpeedMps * input.liftoffSpeedFactor;
  const groundRollM = liftoffSpeedMps ** 2 / (2 * input.averageAccelerationMps2);

  return {
    stallSpeedMps: input.stallSpeedMps,
    liftoffSpeedFactor: input.liftoffSpeedFactor,
    liftoffSpeedMps,
    averageAccelerationMps2: input.averageAccelerationMps2,
    groundRollM,
    requiredRunwayM: groundRollM * safetyFactor,
    safetyFactor,
  };
}

export function calculateLandingGroundRoll(input: LandingGroundRollInput): LandingGroundRollResult {
  const safetyFactor = input.safetyFactor ?? 1;

  assertPositive(input.stallSpeedMps, "Stall speed");
  assertPositive(input.approachSpeedFactor, "Approach speed factor");
  assertPositive(input.touchdownSpeedFactor, "Touchdown speed factor");
  assertPositive(input.averageDecelerationMps2, "Average deceleration");
  assertPositive(safetyFactor, "Safety factor");

  const approachSpeedMps = input.stallSpeedMps * input.approachSpeedFactor;
  const touchdownSpeedMps = approachSpeedMps * input.touchdownSpeedFactor;
  const groundRollM = touchdownSpeedMps ** 2 / (2 * input.averageDecelerationMps2);

  return {
    stallSpeedMps: input.stallSpeedMps,
    approachSpeedFactor: input.approachSpeedFactor,
    approachSpeedMps,
    touchdownSpeedFactor: input.touchdownSpeedFactor,
    touchdownSpeedMps,
    averageDecelerationMps2: input.averageDecelerationMps2,
    groundRollM,
    requiredRunwayM: groundRollM * safetyFactor,
    safetyFactor,
  };
}

export function calculateRunwayMargin(input: RunwayMarginInput): RunwayMarginResult {
  assertPositive(input.availableRunwayM, "Available runway");
  assertPositive(input.requiredRunwayM, "Required runway");

  const marginM = input.availableRunwayM - input.requiredRunwayM;

  return {
    availableRunwayM: input.availableRunwayM,
    requiredRunwayM: input.requiredRunwayM,
    marginM,
    marginPercent: (marginM / input.availableRunwayM) * 100,
    isSufficient: marginM >= 0,
  };
}

export const takeoffLandingDistanceTools: ToolManifest = {
  toolKey: "takeoff-landing-distance",
  tags: ["aircraft", "takeoff", "landing", "runway", "performance"],
  operations: [
    {
      operation: "calculateTakeoffGroundRoll",
      description: "Estimate takeoff ground roll from liftoff speed and average acceleration.",
      inputSchema: z.object({
        stallSpeedMps: z.number().positive(),
        liftoffSpeedFactor: z.number().positive(),
        averageAccelerationMps2: z.number().positive(),
        safetyFactor: z.number().positive().optional(),
      }),
      execute: (input) => calculateTakeoffGroundRoll(input),
    },
    {
      operation: "calculateLandingGroundRoll",
      description: "Estimate landing ground roll from approach/touchdown speed and average deceleration.",
      inputSchema: z.object({
        stallSpeedMps: z.number().positive(),
        approachSpeedFactor: z.number().positive(),
        touchdownSpeedFactor: z.number().positive(),
        averageDecelerationMps2: z.number().positive(),
        safetyFactor: z.number().positive().optional(),
      }),
      execute: (input) => calculateLandingGroundRoll(input),
    },
    {
      operation: "calculateRunwayMargin",
      description: "Compare required runway against available runway and compute remaining margin.",
      inputSchema: z.object({
        availableRunwayM: z.number().positive(),
        requiredRunwayM: z.number().positive(),
      }),
      execute: (input) => calculateRunwayMargin(input),
    },
  ],
};
