import { z } from "zod";
import type { ToolManifest } from "../types";

export interface EclipseDurationResult {
  orbitAltitudeKm: number;
  betaAngleDeg: number;
  bodyRadiusKm: number;
  gravitationalParameterKm3S2: number;
  orbitalRadiusKm: number;
  orbitalPeriodSeconds: number;
  criticalBetaAngleDeg: number;
  eclipseHalfAngleDeg: number | null;
  eclipseDurationSeconds: number | null;
  eclipseDurationMinutes: number | null;
  eclipseFraction: number;
}

export function calculateCircularOrbitEclipse(input: {
  orbitAltitudeKm: number;
  betaAngleDeg: number;
  bodyRadiusKm: number;
  gravitationalParameterKm3S2: number;
}): EclipseDurationResult {
  if (!Number.isFinite(input.orbitAltitudeKm) || input.orbitAltitudeKm < 0) {
    throw new Error("Orbit altitude must be finite and non-negative.");
  }

  if (!Number.isFinite(input.betaAngleDeg) || Math.abs(input.betaAngleDeg) > 90) {
    throw new Error("Beta angle must be between -90 and 90 degrees.");
  }

  if (!Number.isFinite(input.bodyRadiusKm) || input.bodyRadiusKm <= 0) {
    throw new Error("Body radius must be positive.");
  }

  if (!Number.isFinite(input.gravitationalParameterKm3S2) || input.gravitationalParameterKm3S2 <= 0) {
    throw new Error("Gravitational parameter must be positive.");
  }

  const orbitalRadiusKm = input.bodyRadiusKm + input.orbitAltitudeKm;
  const betaRad = (Math.abs(input.betaAngleDeg) * Math.PI) / 180;
  const orbitalPeriodSeconds = 2 * Math.PI * Math.sqrt(orbitalRadiusKm ** 3 / input.gravitationalParameterKm3S2);
  const criticalBetaRad = Math.asin(input.bodyRadiusKm / orbitalRadiusKm);
  const criticalBetaAngleDeg = (criticalBetaRad * 180) / Math.PI;
  const shadowTerm = Math.sqrt(1 - (input.bodyRadiusKm / orbitalRadiusKm) ** 2) / Math.cos(betaRad);

  if (Math.abs(input.betaAngleDeg) >= criticalBetaAngleDeg || shadowTerm >= 1) {
    return {
      orbitAltitudeKm: input.orbitAltitudeKm,
      betaAngleDeg: input.betaAngleDeg,
      bodyRadiusKm: input.bodyRadiusKm,
      gravitationalParameterKm3S2: input.gravitationalParameterKm3S2,
      orbitalRadiusKm,
      orbitalPeriodSeconds,
      criticalBetaAngleDeg,
      eclipseHalfAngleDeg: null,
      eclipseDurationSeconds: null,
      eclipseDurationMinutes: null,
      eclipseFraction: 0,
    };
  }

  const eclipseHalfAngleRad = Math.acos(shadowTerm);
  const eclipseFraction = eclipseHalfAngleRad / Math.PI;
  const eclipseDurationSeconds = orbitalPeriodSeconds * eclipseFraction;

  return {
    orbitAltitudeKm: input.orbitAltitudeKm,
    betaAngleDeg: input.betaAngleDeg,
    bodyRadiusKm: input.bodyRadiusKm,
    gravitationalParameterKm3S2: input.gravitationalParameterKm3S2,
    orbitalRadiusKm,
    orbitalPeriodSeconds,
    criticalBetaAngleDeg,
    eclipseHalfAngleDeg: (eclipseHalfAngleRad * 180) / Math.PI,
    eclipseDurationSeconds,
    eclipseDurationMinutes: eclipseDurationSeconds / 60,
    eclipseFraction,
  };
}

export const eclipseDurationCalculatorTools: ToolManifest = {
  toolKey: "eclipse-duration",
  tags: ["mission-planning", "eclipse", "orbit", "power", "thermal"],
  operations: [
    {
      operation: "calculateCircularOrbitEclipse",
      description: "Calculate circular-orbit eclipse duration as a function of altitude and beta angle.",
      inputSchema: z.object({
        orbitAltitudeKm: z.number().min(0),
        betaAngleDeg: z.number().min(-90).max(90),
        bodyRadiusKm: z.number().positive(),
        gravitationalParameterKm3S2: z.number().positive(),
      }),
      execute: (input) => calculateCircularOrbitEclipse(input),
    },
  ],
};
