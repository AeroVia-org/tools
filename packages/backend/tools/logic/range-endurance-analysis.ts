import { z } from "zod";
import type { ToolManifest } from "../types";

export interface RangeEnduranceInput {
  initialWeight: number;
  finalWeight: number;
  cruiseSpeed: number;
  specificFuelConsumption: number;
  liftToDragRatio: number;
}

export interface RangeEnduranceResult {
  initialWeight: number;
  finalWeight: number;
  fuelWeight: number;
  fuelFraction: number;
  weightRatio: number;
  cruiseSpeed: number;
  specificFuelConsumption: number;
  liftToDragRatio: number;
  rangeKm: number;
  rangeNm: number;
  enduranceHours: number;
  enduranceMinutes: number;
  rangeFactorKm: number;
  enduranceFactorHours: number;
}

export interface RequiredFuelFractionResult {
  requiredFuelFraction: number;
  finalWeightFraction: number;
  weightRatio: number;
  targetRangeKm?: number;
  targetEnduranceHours?: number;
}

const KM_TO_NM = 0.539956803;

function validateCommon(cruiseSpeed: number, specificFuelConsumption: number, liftToDragRatio: number) {
  if (cruiseSpeed <= 0) {
    throw new Error("Cruise speed must be positive.");
  }
  if (specificFuelConsumption <= 0) {
    throw new Error("Specific fuel consumption must be positive.");
  }
  if (liftToDragRatio <= 0) {
    throw new Error("Lift-to-drag ratio must be positive.");
  }
}

export function calculateRangeEndurance(input: RangeEnduranceInput): RangeEnduranceResult {
  const { initialWeight, finalWeight, cruiseSpeed, specificFuelConsumption, liftToDragRatio } = input;

  if (initialWeight <= 0) {
    throw new Error("Initial weight must be positive.");
  }
  if (finalWeight <= 0) {
    throw new Error("Final weight must be positive.");
  }
  if (finalWeight >= initialWeight) {
    throw new Error("Final weight must be less than initial weight.");
  }
  validateCommon(cruiseSpeed, specificFuelConsumption, liftToDragRatio);

  const weightRatio = initialWeight / finalWeight;
  const fuelWeight = initialWeight - finalWeight;
  const fuelFraction = fuelWeight / initialWeight;
  const logarithmicWeightRatio = Math.log(weightRatio);
  const cruiseSpeedKmh = cruiseSpeed * 3.6;
  const rangeFactorKm = (cruiseSpeedKmh / specificFuelConsumption) * liftToDragRatio;
  const enduranceFactorHours = liftToDragRatio / specificFuelConsumption;
  const rangeKm = rangeFactorKm * logarithmicWeightRatio;
  const enduranceHours = enduranceFactorHours * logarithmicWeightRatio;

  return {
    initialWeight,
    finalWeight,
    fuelWeight,
    fuelFraction,
    weightRatio,
    cruiseSpeed,
    specificFuelConsumption,
    liftToDragRatio,
    rangeKm,
    rangeNm: rangeKm * KM_TO_NM,
    enduranceHours,
    enduranceMinutes: enduranceHours * 60,
    rangeFactorKm,
    enduranceFactorHours,
  };
}

export function calculateRequiredFuelFractionForRange(args: {
  targetRangeKm: number;
  cruiseSpeed: number;
  specificFuelConsumption: number;
  liftToDragRatio: number;
}): RequiredFuelFractionResult {
  const { targetRangeKm, cruiseSpeed, specificFuelConsumption, liftToDragRatio } = args;

  if (targetRangeKm < 0) {
    throw new Error("Target range cannot be negative.");
  }
  validateCommon(cruiseSpeed, specificFuelConsumption, liftToDragRatio);

  const cruiseSpeedKmh = cruiseSpeed * 3.6;
  const exponent = targetRangeKm / ((cruiseSpeedKmh / specificFuelConsumption) * liftToDragRatio);
  const weightRatio = Math.exp(exponent);
  const finalWeightFraction = 1 / weightRatio;

  return {
    requiredFuelFraction: 1 - finalWeightFraction,
    finalWeightFraction,
    weightRatio,
    targetRangeKm,
  };
}

export function calculateRequiredFuelFractionForEndurance(args: {
  targetEnduranceHours: number;
  specificFuelConsumption: number;
  liftToDragRatio: number;
}): RequiredFuelFractionResult {
  const { targetEnduranceHours, specificFuelConsumption, liftToDragRatio } = args;

  if (targetEnduranceHours < 0) {
    throw new Error("Target endurance cannot be negative.");
  }
  if (specificFuelConsumption <= 0) {
    throw new Error("Specific fuel consumption must be positive.");
  }
  if (liftToDragRatio <= 0) {
    throw new Error("Lift-to-drag ratio must be positive.");
  }

  const exponent = targetEnduranceHours / (liftToDragRatio / specificFuelConsumption);
  const weightRatio = Math.exp(exponent);
  const finalWeightFraction = 1 / weightRatio;

  return {
    requiredFuelFraction: 1 - finalWeightFraction,
    finalWeightFraction,
    weightRatio,
    targetEnduranceHours,
  };
}

export const rangeEnduranceAnalysisTools: ToolManifest = {
  toolKey: "range-endurance-analysis",
  tags: ["aircraft", "range", "endurance", "breguet"],
  operations: [
    {
      operation: "calculateRangeEndurance",
      description: "Compute Breguet range and endurance from weight ratio, cruise speed, SFC, and L/D.",
      inputSchema: z.object({
        initialWeight: z.number().positive(),
        finalWeight: z.number().positive(),
        cruiseSpeed: z.number().positive(),
        specificFuelConsumption: z.number().positive(),
        liftToDragRatio: z.number().positive(),
      }),
      execute: (input) => calculateRangeEndurance(input),
    },
    {
      operation: "calculateRequiredFuelFractionForRange",
      description: "Compute ideal Breguet fuel fraction required for a target range.",
      inputSchema: z.object({
        targetRangeKm: z.number().nonnegative(),
        cruiseSpeed: z.number().positive(),
        specificFuelConsumption: z.number().positive(),
        liftToDragRatio: z.number().positive(),
      }),
      execute: (input) => calculateRequiredFuelFractionForRange(input),
    },
    {
      operation: "calculateRequiredFuelFractionForEndurance",
      description: "Compute ideal Breguet fuel fraction required for target endurance.",
      inputSchema: z.object({
        targetEnduranceHours: z.number().nonnegative(),
        specificFuelConsumption: z.number().positive(),
        liftToDragRatio: z.number().positive(),
      }),
      execute: (input) => calculateRequiredFuelFractionForEndurance(input),
    },
  ],
};
