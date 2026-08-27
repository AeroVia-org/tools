import { z } from "zod";
import type { ToolManifest } from "../types";

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const SECONDS_PER_DAY = 86_400;
const DAYS_PER_TROPICAL_YEAR = 365.2422;
const EARTH_MU_KM3_S2 = 398_600.4418;
const EARTH_EQUATORIAL_RADIUS_KM = 6_378.137;
const EARTH_J2 = 1.08262668e-3;

export interface SunSynchronousOrbitInput {
  altitudeKm: number;
  eccentricity?: number;
  targetRaanDriftDegPerDay?: number;
  gravitationalParameterKm3S2?: number;
  equatorialRadiusKm?: number;
  j2?: number;
}

export interface SunSynchronousOrbitResult {
  altitudeKm: number;
  semiMajorAxisKm: number;
  semiLatusRectumKm: number;
  eccentricity: number;
  inclinationDeg: number;
  targetRaanDriftDegPerDay: number;
  targetRaanDriftDegPerYear: number;
  meanMotionRadPerSecond: number;
  orbitalPeriodMinutes: number;
  nodalPrecessionRadPerSecond: number;
  nodalPrecessionDegPerDay: number;
  isRetrograde: boolean;
  localSolarTimeDriftMinutesPerDay: number;
}

function ensureFinite(value: number, label: string) {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
}

export function calculateSunSynchronousOrbit(input: SunSynchronousOrbitInput): SunSynchronousOrbitResult {
  ensureFinite(input.altitudeKm, "Altitude");
  if (input.altitudeKm < 120 || input.altitudeKm > 6_000) {
    throw new Error("Altitude must be between 120 km and 6,000 km for this low-Earth SSO designer.");
  }

  const eccentricity = input.eccentricity ?? 0;
  if (!Number.isFinite(eccentricity) || eccentricity < 0 || eccentricity >= 0.2) {
    throw new Error("Eccentricity must be at least 0 and less than 0.2 for this near-circular SSO designer.");
  }

  const targetRaanDriftDegPerDay = input.targetRaanDriftDegPerDay ?? 360 / DAYS_PER_TROPICAL_YEAR;
  if (!Number.isFinite(targetRaanDriftDegPerDay) || targetRaanDriftDegPerDay <= 0) {
    throw new Error("Target RAAN drift must be a positive finite value in degrees per day.");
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
  const semiLatusRectumKm = semiMajorAxisKm * (1 - eccentricity ** 2);
  const meanMotionRadPerSecond = Math.sqrt(gravitationalParameterKm3S2 / semiMajorAxisKm ** 3);
  const targetRaanDriftRadPerSecond = (targetRaanDriftDegPerDay * DEG_TO_RAD) / SECONDS_PER_DAY;
  const cosineInclination =
    -targetRaanDriftRadPerSecond / (1.5 * j2 * meanMotionRadPerSecond * (equatorialRadiusKm / semiLatusRectumKm) ** 2);

  if (Math.abs(cosineInclination) > 1) {
    throw new Error("Requested RAAN drift is not reachable at this altitude and eccentricity.");
  }

  const inclinationDeg = Math.acos(cosineInclination) * RAD_TO_DEG;
  const nodalPrecessionRadPerSecond =
    -1.5 *
    j2 *
    meanMotionRadPerSecond *
    (equatorialRadiusKm / semiLatusRectumKm) ** 2 *
    Math.cos(inclinationDeg * DEG_TO_RAD);
  const nodalPrecessionDegPerDay = nodalPrecessionRadPerSecond * RAD_TO_DEG * SECONDS_PER_DAY;

  return {
    altitudeKm: input.altitudeKm,
    semiMajorAxisKm,
    semiLatusRectumKm,
    eccentricity,
    inclinationDeg,
    targetRaanDriftDegPerDay,
    targetRaanDriftDegPerYear: targetRaanDriftDegPerDay * DAYS_PER_TROPICAL_YEAR,
    meanMotionRadPerSecond,
    orbitalPeriodMinutes: (2 * Math.PI) / meanMotionRadPerSecond / 60,
    nodalPrecessionRadPerSecond,
    nodalPrecessionDegPerDay,
    isRetrograde: inclinationDeg > 90,
    localSolarTimeDriftMinutesPerDay: (nodalPrecessionDegPerDay - 360 / DAYS_PER_TROPICAL_YEAR) * 4,
  };
}

export const sunSynchronousOrbitDesignerTools: ToolManifest = {
  toolKey: "sun-synchronous-orbit-designer",
  tags: ["orbital-mechanics", "sun-synchronous", "sso", "j2", "raan"],
  operations: [
    {
      operation: "calculateSunSynchronousOrbit",
      description: "Design the retrograde inclination needed for a sun-synchronous low Earth orbit.",
      inputSchema: z.object({
        altitudeKm: z.number().min(120).max(6_000),
        eccentricity: z.number().min(0).lt(0.2).optional(),
        targetRaanDriftDegPerDay: z.number().positive().optional(),
        gravitationalParameterKm3S2: z.number().positive().optional(),
        equatorialRadiusKm: z.number().positive().optional(),
        j2: z.number().positive().optional(),
      }),
      execute: (input) => calculateSunSynchronousOrbit(input),
    },
  ],
};
