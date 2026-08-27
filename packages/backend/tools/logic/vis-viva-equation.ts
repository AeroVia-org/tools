import { z } from "zod";
import type { ToolManifest } from "../types";

export interface VisVivaResult {
  radiusKm: number;
  semiMajorAxisKm: number;
  gravitationalParameterKm3S2: number;
  orbitalVelocityKms: number;
  orbitalVelocityMs: number;
  specificOrbitalEnergyKm2S2: number;
}

export function calculateVisVivaVelocity(input: {
  radiusKm: number;
  semiMajorAxisKm: number;
  gravitationalParameterKm3S2: number;
}): VisVivaResult {
  if (!Number.isFinite(input.radiusKm) || input.radiusKm <= 0) {
    throw new Error("Radius must be positive.");
  }

  if (!Number.isFinite(input.semiMajorAxisKm) || input.semiMajorAxisKm <= 0) {
    throw new Error("Semi-major axis must be positive.");
  }

  if (!Number.isFinite(input.gravitationalParameterKm3S2) || input.gravitationalParameterKm3S2 <= 0) {
    throw new Error("Gravitational parameter must be positive.");
  }

  const velocitySquared = input.gravitationalParameterKm3S2 * (2 / input.radiusKm - 1 / input.semiMajorAxisKm);
  if (velocitySquared <= 0) {
    throw new Error("Radius and semi-major axis do not produce a real elliptic-orbit velocity.");
  }

  return {
    radiusKm: input.radiusKm,
    semiMajorAxisKm: input.semiMajorAxisKm,
    gravitationalParameterKm3S2: input.gravitationalParameterKm3S2,
    orbitalVelocityKms: Math.sqrt(velocitySquared),
    orbitalVelocityMs: Math.sqrt(velocitySquared) * 1000,
    specificOrbitalEnergyKm2S2: -input.gravitationalParameterKm3S2 / (2 * input.semiMajorAxisKm),
  };
}

export const visVivaCalculatorTools: ToolManifest = {
  toolKey: "vis-viva-equation",
  tags: ["orbital-mechanics", "vis-viva", "orbit", "velocity", "energy"],
  operations: [
    {
      operation: "calculateVisVivaVelocity",
      description:
        "Calculate orbital velocity from radius, semi-major axis, and gravitational parameter using vis-viva.",
      inputSchema: z.object({
        radiusKm: z.number().positive(),
        semiMajorAxisKm: z.number().positive(),
        gravitationalParameterKm3S2: z.number().positive(),
      }),
      execute: (input) => calculateVisVivaVelocity(input),
    },
  ],
};
