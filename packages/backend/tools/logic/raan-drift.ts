import { z } from "zod";
import type { ToolManifest } from "../types";

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const SECONDS_PER_DAY = 86_400;
const EARTH_MU_KM3_S2 = 398_600.4418;
const EARTH_EQUATORIAL_RADIUS_KM = 6_378.137;
const EARTH_J2 = 1.08262668e-3;

export interface RaanDriftResult {
  semiMajorAxisKm: number;
  altitudeKm: number;
  eccentricity: number;
  inclinationDeg: number;
  meanMotionRadPerSecond: number;
  orbitalPeriodMinutes: number;
  semiLatusRectumKm: number;
  raanRateRadPerSecond: number;
  raanRateDegPerDay: number;
  raanRateDegPerYear: number;
  nodalRegressionDirection: "eastward" | "westward" | "none";
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function calculateRaanDrift(input: {
  altitudeKm: number;
  inclinationDeg: number;
  eccentricity?: number;
  gravitationalParameterKm3S2?: number;
  equatorialRadiusKm?: number;
  j2?: number;
}): RaanDriftResult {
  ensureFinite(input.altitudeKm, "Altitude");
  ensureFinite(input.inclinationDeg, "Inclination");

  if (input.altitudeKm < 120 || input.altitudeKm > 50_000) {
    throw new Error("Altitude must be between 120 km and 50,000 km for this Earth-orbit J2 estimate.");
  }

  if (input.inclinationDeg < 0 || input.inclinationDeg > 180) {
    throw new Error("Inclination must be between 0 and 180 degrees.");
  }

  const eccentricity = input.eccentricity ?? 0;
  if (!Number.isFinite(eccentricity) || eccentricity < 0 || eccentricity >= 1) {
    throw new Error("Eccentricity must be at least 0 and less than 1.");
  }

  const gravitationalParameterKm3S2 = input.gravitationalParameterKm3S2 ?? EARTH_MU_KM3_S2;
  const equatorialRadiusKm = input.equatorialRadiusKm ?? EARTH_EQUATORIAL_RADIUS_KM;
  const j2 = input.j2 ?? EARTH_J2;

  if (!Number.isFinite(gravitationalParameterKm3S2) || gravitationalParameterKm3S2 <= 0) {
    throw new Error("Gravitational parameter must be a positive finite number.");
  }

  if (!Number.isFinite(equatorialRadiusKm) || equatorialRadiusKm <= 0) {
    throw new Error("Equatorial radius must be a positive finite number.");
  }

  if (!Number.isFinite(j2) || j2 <= 0) {
    throw new Error("J2 must be a positive finite number.");
  }

  const semiMajorAxisKm = equatorialRadiusKm + input.altitudeKm;
  const semiLatusRectumKm = semiMajorAxisKm * (1 - eccentricity * eccentricity);
  const meanMotionRadPerSecond = Math.sqrt(gravitationalParameterKm3S2 / semiMajorAxisKm ** 3);
  const inclinationRad = input.inclinationDeg * DEG_TO_RAD;
  const raanRateRadPerSecond =
    -1.5 * j2 * meanMotionRadPerSecond * (equatorialRadiusKm / semiLatusRectumKm) ** 2 * Math.cos(inclinationRad);
  const raanRateDegPerDay = raanRateRadPerSecond * RAD_TO_DEG * SECONDS_PER_DAY;

  return {
    semiMajorAxisKm,
    altitudeKm: input.altitudeKm,
    eccentricity,
    inclinationDeg: input.inclinationDeg,
    meanMotionRadPerSecond,
    orbitalPeriodMinutes: (2 * Math.PI) / meanMotionRadPerSecond / 60,
    semiLatusRectumKm,
    raanRateRadPerSecond,
    raanRateDegPerDay,
    raanRateDegPerYear: raanRateDegPerDay * 365.2422,
    nodalRegressionDirection:
      Math.abs(raanRateDegPerDay) < 1e-12 ? "none" : raanRateDegPerDay > 0 ? "eastward" : "westward",
  };
}

export const raanDriftCalculatorTools: ToolManifest = {
  toolKey: "raan-drift",
  tags: ["orbital-mechanics", "raan", "j2", "nodal-precession", "sun-synchronous"],
  operations: [
    {
      operation: "calculateRaanDrift",
      description: "Calculate secular RAAN drift from Earth's J2 oblateness for an elliptical orbit.",
      inputSchema: z.object({
        altitudeKm: z.number().min(120).max(50_000),
        inclinationDeg: z.number().min(0).max(180),
        eccentricity: z.number().min(0).lt(1).optional(),
        gravitationalParameterKm3S2: z.number().positive().optional(),
        equatorialRadiusKm: z.number().positive().optional(),
        j2: z.number().positive().optional(),
      }),
      execute: (input) => calculateRaanDrift(input),
    },
  ],
};
