import { z } from "zod";
import type { ToolManifest } from "../types";

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const TWO_PI = 2 * Math.PI;

export interface KeplerEllipticResult {
  eccentricity: number;
  meanAnomalyDeg: number;
  meanAnomalyRad: number;
  normalizedMeanAnomalyDeg: number;
  normalizedMeanAnomalyRad: number;
  eccentricAnomalyDeg: number;
  eccentricAnomalyRad: number;
  trueAnomalyDeg: number;
  trueAnomalyRad: number;
  radiusOverSemiMajorAxis: number;
  iterations: number;
  residualRad: number;
  converged: boolean;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

const normalizeRadians = (angleRad: number) => ((angleRad % TWO_PI) + TWO_PI) % TWO_PI;

export function solveEllipticKepler(input: {
  eccentricity: number;
  meanAnomalyDeg: number;
  tolerance?: number;
  maxIterations?: number;
}): KeplerEllipticResult {
  ensureFinite(input.eccentricity, "Eccentricity");
  ensureFinite(input.meanAnomalyDeg, "Mean anomaly");

  if (input.eccentricity < 0 || input.eccentricity >= 1) {
    throw new Error("Eccentricity must be at least 0 and less than 1 for elliptical Kepler solutions.");
  }

  const tolerance = input.tolerance ?? 1e-12;
  if (!Number.isFinite(tolerance) || tolerance <= 0 || tolerance > 1e-6) {
    throw new Error("Tolerance must be a positive finite number no larger than 1e-6 radians.");
  }

  const maxIterations = input.maxIterations ?? 30;
  if (!Number.isInteger(maxIterations) || maxIterations < 3 || maxIterations > 100) {
    throw new Error("Maximum iterations must be an integer from 3 to 100.");
  }

  const meanAnomalyRad = input.meanAnomalyDeg * DEG_TO_RAD;
  const normalizedMeanAnomalyRad = normalizeRadians(meanAnomalyRad);
  let eccentricAnomalyRad = input.eccentricity < 0.8 ? normalizedMeanAnomalyRad : Math.PI;
  let iterations = 0;
  let residualRad = eccentricAnomalyRad - input.eccentricity * Math.sin(eccentricAnomalyRad) - normalizedMeanAnomalyRad;

  for (iterations = 1; iterations <= maxIterations; iterations += 1) {
    const derivative = 1 - input.eccentricity * Math.cos(eccentricAnomalyRad);
    const correction = residualRad / derivative;
    eccentricAnomalyRad -= correction;
    residualRad = eccentricAnomalyRad - input.eccentricity * Math.sin(eccentricAnomalyRad) - normalizedMeanAnomalyRad;

    if (Math.abs(correction) <= tolerance) {
      break;
    }
  }

  const converged = Math.abs(residualRad) <= tolerance * 10;
  if (!converged) {
    throw new Error("Kepler iteration did not converge for the supplied inputs.");
  }

  eccentricAnomalyRad = normalizeRadians(eccentricAnomalyRad);
  residualRad = eccentricAnomalyRad - input.eccentricity * Math.sin(eccentricAnomalyRad) - normalizedMeanAnomalyRad;

  const trueAnomalyRad = normalizeRadians(
    Math.atan2(
      Math.sqrt(1 - input.eccentricity * input.eccentricity) * Math.sin(eccentricAnomalyRad),
      Math.cos(eccentricAnomalyRad) - input.eccentricity,
    ),
  );

  return {
    eccentricity: input.eccentricity,
    meanAnomalyDeg: input.meanAnomalyDeg,
    meanAnomalyRad,
    normalizedMeanAnomalyDeg: normalizedMeanAnomalyRad * RAD_TO_DEG,
    normalizedMeanAnomalyRad,
    eccentricAnomalyDeg: eccentricAnomalyRad * RAD_TO_DEG,
    eccentricAnomalyRad,
    trueAnomalyDeg: trueAnomalyRad * RAD_TO_DEG,
    trueAnomalyRad,
    radiusOverSemiMajorAxis: 1 - input.eccentricity * Math.cos(eccentricAnomalyRad),
    iterations,
    residualRad,
    converged,
  };
}

export const keplersEquationSolverTools: ToolManifest = {
  toolKey: "keplers-equation-solver",
  tags: ["orbital-mechanics", "kepler", "mean-anomaly", "eccentric-anomaly", "true-anomaly"],
  operations: [
    {
      operation: "solveEllipticKepler",
      description: "Solve elliptical Kepler's equation from mean anomaly and eccentricity.",
      inputSchema: z.object({
        eccentricity: z.number().min(0).lt(1),
        meanAnomalyDeg: z.number(),
        tolerance: z.number().positive().max(1e-6).optional(),
        maxIterations: z.number().int().min(3).max(100).optional(),
      }),
      execute: (input) => solveEllipticKepler(input),
    },
  ],
};
