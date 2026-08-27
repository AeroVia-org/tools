import { z } from "zod";
import type { ToolManifest } from "../types";

export interface PropellerPerformanceInput {
  flightSpeedMps: number;
  rpm: number;
  diameterM: number;
  thrustN: number;
  shaftPowerW: number;
  airDensityKgM3?: number;
}

export interface PropellerPerformanceResult {
  flightSpeedMps: number;
  rpm: number;
  rotationsPerSecond: number;
  diameterM: number;
  airDensityKgM3: number;
  thrustN: number;
  shaftPowerW: number;
  advanceRatio: number;
  thrustCoefficient: number;
  powerCoefficient: number;
  thrustPowerW: number;
  propulsiveEfficiency: number;
  diskAreaM2: number;
  diskLoadingNPerM2: number;
  tipSpeedMps: number;
  consistencyWarning: string | null;
}

function ensurePositive(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
}

export function analyzePropellerPerformance(input: PropellerPerformanceInput): PropellerPerformanceResult {
  const airDensityKgM3 = input.airDensityKgM3 ?? 1.225;

  ensurePositive(input.flightSpeedMps, "Flight speed");
  ensurePositive(input.rpm, "RPM");
  ensurePositive(input.diameterM, "Diameter");
  ensurePositive(input.thrustN, "Thrust");
  ensurePositive(input.shaftPowerW, "Shaft power");
  ensurePositive(airDensityKgM3, "Air density");

  const rotationsPerSecond = input.rpm / 60;
  const advanceRatio = input.flightSpeedMps / (rotationsPerSecond * input.diameterM);
  const thrustCoefficient = input.thrustN / (airDensityKgM3 * rotationsPerSecond ** 2 * input.diameterM ** 4);
  const powerCoefficient = input.shaftPowerW / (airDensityKgM3 * rotationsPerSecond ** 3 * input.diameterM ** 5);
  const thrustPowerW = input.thrustN * input.flightSpeedMps;
  const propulsiveEfficiency = thrustPowerW / input.shaftPowerW;
  const diskAreaM2 = (Math.PI * input.diameterM ** 2) / 4;
  const diskLoadingNPerM2 = input.thrustN / diskAreaM2;
  const tipSpeedMps = Math.PI * input.diameterM * rotationsPerSecond;

  return {
    flightSpeedMps: input.flightSpeedMps,
    rpm: input.rpm,
    rotationsPerSecond,
    diameterM: input.diameterM,
    airDensityKgM3,
    thrustN: input.thrustN,
    shaftPowerW: input.shaftPowerW,
    advanceRatio,
    thrustCoefficient,
    powerCoefficient,
    thrustPowerW,
    propulsiveEfficiency,
    diskAreaM2,
    diskLoadingNPerM2,
    tipSpeedMps,
    consistencyWarning:
      propulsiveEfficiency > 1
        ? "Inputs imply propulsive efficiency above 100%; check thrust, airspeed, and shaft power."
        : null,
  };
}

export const propellerPerformanceEstimatorTools: ToolManifest = {
  toolKey: "propeller-performance-estimator",
  tags: ["propulsion", "propeller", "advance-ratio", "efficiency", "thrust-coefficient"],
  operations: [
    {
      operation: "analyzePropellerPerformance",
      description:
        "Calculate nondimensional propeller advance ratio, thrust coefficient, power coefficient, and efficiency.",
      inputSchema: z.object({
        flightSpeedMps: z.number().positive(),
        rpm: z.number().positive(),
        diameterM: z.number().positive(),
        thrustN: z.number().positive(),
        shaftPowerW: z.number().positive(),
        airDensityKgM3: z.number().positive().optional(),
      }),
      execute: (input) => analyzePropellerPerformance(input),
    },
  ],
};
