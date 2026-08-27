import { z } from "zod";
import type { ToolManifest } from "../types";

const RAD_TO_DEG = 180 / Math.PI;

export interface HyperbolicFlybyInput {
  gravitationalParameterKm3S2: number;
  periapsisRadiusKm: number;
  hyperbolicExcessVelocityKms: number;
}

export interface HyperbolicFlybyResult {
  gravitationalParameterKm3S2: number;
  periapsisRadiusKm: number;
  hyperbolicExcessVelocityKms: number;
  c3Km2S2: number;
  semiMajorAxisKm: number;
  eccentricity: number;
  periapsisVelocityKms: number;
  escapeVelocityAtPeriapsisKms: number;
  turnAngleDeg: number;
  impactParameterKm: number;
}

export interface EscapeVelocityInput {
  gravitationalParameterKm3S2: number;
  radiusKm: number;
}

export interface EscapeVelocityResult {
  gravitationalParameterKm3S2: number;
  radiusKm: number;
  escapeVelocityKms: number;
}

function assertPositive(value: number, label: string) {
  if (value <= 0) {
    throw new Error(`${label} must be positive.`);
  }
}

export function calculateEscapeVelocity(input: EscapeVelocityInput): EscapeVelocityResult {
  assertPositive(input.gravitationalParameterKm3S2, "Gravitational parameter");
  assertPositive(input.radiusKm, "Radius");

  return {
    gravitationalParameterKm3S2: input.gravitationalParameterKm3S2,
    radiusKm: input.radiusKm,
    escapeVelocityKms: Math.sqrt((2 * input.gravitationalParameterKm3S2) / input.radiusKm),
  };
}

export function calculateHyperbolicFlyby(input: HyperbolicFlybyInput): HyperbolicFlybyResult {
  assertPositive(input.gravitationalParameterKm3S2, "Gravitational parameter");
  assertPositive(input.periapsisRadiusKm, "Periapsis radius");
  assertPositive(input.hyperbolicExcessVelocityKms, "Hyperbolic excess velocity");

  const c3Km2S2 = input.hyperbolicExcessVelocityKms ** 2;
  const semiMajorAxisKm = -input.gravitationalParameterKm3S2 / c3Km2S2;
  const eccentricity = 1 + (input.periapsisRadiusKm * c3Km2S2) / input.gravitationalParameterKm3S2;
  const escapeVelocityAtPeriapsisKms = calculateEscapeVelocity({
    gravitationalParameterKm3S2: input.gravitationalParameterKm3S2,
    radiusKm: input.periapsisRadiusKm,
  }).escapeVelocityKms;

  return {
    gravitationalParameterKm3S2: input.gravitationalParameterKm3S2,
    periapsisRadiusKm: input.periapsisRadiusKm,
    hyperbolicExcessVelocityKms: input.hyperbolicExcessVelocityKms,
    c3Km2S2,
    semiMajorAxisKm,
    eccentricity,
    periapsisVelocityKms: Math.sqrt(c3Km2S2 + (2 * input.gravitationalParameterKm3S2) / input.periapsisRadiusKm),
    escapeVelocityAtPeriapsisKms,
    turnAngleDeg: 2 * Math.asin(1 / eccentricity) * RAD_TO_DEG,
    impactParameterKm: Math.abs(semiMajorAxisKm) * Math.sqrt(eccentricity ** 2 - 1),
  };
}

export const hyperbolicTrajectoryCalculatorTools: ToolManifest = {
  toolKey: "hyperbolic-trajectory",
  tags: ["orbital-mechanics", "hyperbolic", "flyby", "escape", "c3"],
  operations: [
    {
      operation: "calculateHyperbolicFlyby",
      description: "Compute hyperbolic flyby geometry from v-infinity, periapsis radius, and central-body mu.",
      inputSchema: z.object({
        gravitationalParameterKm3S2: z.number().positive(),
        periapsisRadiusKm: z.number().positive(),
        hyperbolicExcessVelocityKms: z.number().positive(),
      }),
      execute: (input) => calculateHyperbolicFlyby(input),
    },
    {
      operation: "calculateEscapeVelocity",
      description: "Compute local escape velocity from gravitational parameter and radius.",
      inputSchema: z.object({
        gravitationalParameterKm3S2: z.number().positive(),
        radiusKm: z.number().positive(),
      }),
      execute: (input) => calculateEscapeVelocity(input),
    },
  ],
};
