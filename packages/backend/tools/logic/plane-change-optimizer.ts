import { z } from "zod";
import type { ToolManifest } from "../types";

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export interface PlaneChangeResult {
  initialInclinationDeg: number;
  finalInclinationDeg: number;
  raanChangeDeg: number;
  burnVelocityKms: number;
  planeChangeAngleDeg: number;
  planeChangeAngleRad: number;
  deltaVKms: number;
  deltaVMs: number;
  velocityFraction: number;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function calculatePlaneChangeDeltaV(input: {
  initialInclinationDeg: number;
  finalInclinationDeg: number;
  raanChangeDeg: number;
  burnVelocityKms: number;
}): PlaneChangeResult {
  ensureFinite(input.initialInclinationDeg, "Initial inclination");
  ensureFinite(input.finalInclinationDeg, "Final inclination");
  ensureFinite(input.raanChangeDeg, "RAAN change");

  if (input.initialInclinationDeg < 0 || input.initialInclinationDeg > 180) {
    throw new Error("Initial inclination must be between 0 and 180 degrees.");
  }

  if (input.finalInclinationDeg < 0 || input.finalInclinationDeg > 180) {
    throw new Error("Final inclination must be between 0 and 180 degrees.");
  }

  if (!Number.isFinite(input.burnVelocityKms) || input.burnVelocityKms <= 0) {
    throw new Error("Burn velocity must be a positive finite number.");
  }

  const initialInclinationRad = input.initialInclinationDeg * DEG_TO_RAD;
  const finalInclinationRad = input.finalInclinationDeg * DEG_TO_RAD;
  const raanChangeRad = input.raanChangeDeg * DEG_TO_RAD;
  const planeAngleCos =
    Math.cos(initialInclinationRad) * Math.cos(finalInclinationRad) +
    Math.sin(initialInclinationRad) * Math.sin(finalInclinationRad) * Math.cos(raanChangeRad);
  const boundedPlaneAngleCos = Math.max(-1, Math.min(1, planeAngleCos));
  const planeChangeAngleRad = Math.acos(boundedPlaneAngleCos);
  const deltaVKms = 2 * input.burnVelocityKms * Math.sin(planeChangeAngleRad / 2);

  return {
    initialInclinationDeg: input.initialInclinationDeg,
    finalInclinationDeg: input.finalInclinationDeg,
    raanChangeDeg: input.raanChangeDeg,
    burnVelocityKms: input.burnVelocityKms,
    planeChangeAngleDeg: planeChangeAngleRad * RAD_TO_DEG,
    planeChangeAngleRad,
    deltaVKms,
    deltaVMs: deltaVKms * 1000,
    velocityFraction: deltaVKms / input.burnVelocityKms,
  };
}

export const planeChangeOptimizerTools: ToolManifest = {
  toolKey: "plane-change-optimizer",
  tags: ["orbital-mechanics", "plane-change", "inclination", "raan", "delta-v"],
  operations: [
    {
      operation: "calculatePlaneChangeDeltaV",
      description: "Calculate impulsive delta-v for a combined inclination and RAAN plane change.",
      inputSchema: z.object({
        initialInclinationDeg: z.number().min(0).max(180),
        finalInclinationDeg: z.number().min(0).max(180),
        raanChangeDeg: z.number(),
        burnVelocityKms: z.number().positive(),
      }),
      execute: (input) => calculatePlaneChangeDeltaV(input),
    },
  ],
};
