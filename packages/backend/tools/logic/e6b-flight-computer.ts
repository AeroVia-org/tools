import { z } from "zod";
import type { ToolManifest } from "../types";

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export interface WindCorrectionInput {
  trueCourseDeg: number;
  trueAirspeedKt: number;
  windDirectionFromDeg: number;
  windSpeedKt: number;
}

export interface WindCorrectionResult {
  trueCourseDeg: number;
  trueAirspeedKt: number;
  windDirectionFromDeg: number;
  windSpeedKt: number;
  windCorrectionAngleDeg: number;
  trueHeadingDeg: number;
  groundSpeedKt: number;
  crosswindComponentKt: number;
  headwindComponentKt: number;
}

export interface DensityAltitudeInput {
  pressureAltitudeFt: number;
  outsideAirTemperatureC: number;
}

export interface DensityAltitudeResult {
  pressureAltitudeFt: number;
  outsideAirTemperatureC: number;
  isaTemperatureC: number;
  isaDeviationC: number;
  densityAltitudeFt: number;
}

function assertPositive(value: number, label: string) {
  if (value <= 0) {
    throw new Error(`${label} must be positive.`);
  }
}

function normalizeDegrees(degrees: number) {
  return ((degrees % 360) + 360) % 360;
}

export function calculateWindCorrection(input: WindCorrectionInput): WindCorrectionResult {
  assertPositive(input.trueAirspeedKt, "True airspeed");
  if (input.windSpeedKt < 0) {
    throw new Error("Wind speed cannot be negative.");
  }
  if (input.windSpeedKt >= input.trueAirspeedKt) {
    throw new Error("Wind speed must be less than true airspeed for this wind-triangle solution.");
  }

  const trueCourseDeg = normalizeDegrees(input.trueCourseDeg);
  const windDirectionFromDeg = normalizeDegrees(input.windDirectionFromDeg);
  const windAngleRad = (windDirectionFromDeg - trueCourseDeg) * DEG_TO_RAD;
  const crosswindComponentKt = input.windSpeedKt * Math.sin(windAngleRad);
  const headwindComponentKt = input.windSpeedKt * Math.cos(windAngleRad);
  const windCorrectionAngleDeg = Math.asin(crosswindComponentKt / input.trueAirspeedKt) * RAD_TO_DEG;
  const trueHeadingDeg = normalizeDegrees(trueCourseDeg + windCorrectionAngleDeg);
  const groundSpeedKt = input.trueAirspeedKt * Math.cos(windCorrectionAngleDeg * DEG_TO_RAD) - headwindComponentKt;

  return {
    trueCourseDeg,
    trueAirspeedKt: input.trueAirspeedKt,
    windDirectionFromDeg,
    windSpeedKt: input.windSpeedKt,
    windCorrectionAngleDeg,
    trueHeadingDeg,
    groundSpeedKt,
    crosswindComponentKt,
    headwindComponentKt,
  };
}

export function calculateDensityAltitude(input: DensityAltitudeInput): DensityAltitudeResult {
  const isaTemperatureC = 15 - 2 * (input.pressureAltitudeFt / 1000);
  const isaDeviationC = input.outsideAirTemperatureC - isaTemperatureC;
  const densityAltitudeFt = input.pressureAltitudeFt + 120 * isaDeviationC;

  return {
    pressureAltitudeFt: input.pressureAltitudeFt,
    outsideAirTemperatureC: input.outsideAirTemperatureC,
    isaTemperatureC,
    isaDeviationC,
    densityAltitudeFt,
  };
}

export const e6bFlightComputerTools: ToolManifest = {
  toolKey: "e6b-flight-computer",
  tags: ["flight-planning", "e6b", "wind", "density-altitude", "navigation"],
  operations: [
    {
      operation: "calculateWindCorrection",
      description: "Compute wind correction angle, true heading, and groundspeed from the E6B wind triangle.",
      inputSchema: z.object({
        trueCourseDeg: z.number(),
        trueAirspeedKt: z.number().positive(),
        windDirectionFromDeg: z.number(),
        windSpeedKt: z.number().nonnegative(),
      }),
      execute: (input) => calculateWindCorrection(input),
    },
    {
      operation: "calculateDensityAltitude",
      description: "Estimate density altitude from pressure altitude and outside air temperature.",
      inputSchema: z.object({
        pressureAltitudeFt: z.number(),
        outsideAirTemperatureC: z.number(),
      }),
      execute: (input) => calculateDensityAltitude(input),
    },
  ],
};
