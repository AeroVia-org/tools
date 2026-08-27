import { z } from "zod";
import type { ToolManifest } from "../types";

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const TOLERANCE = 1e-10;

export interface ObliqueShockInput {
  upstreamMach: number;
  deflectionAngleDeg: number;
  gamma?: number;
  solution?: "weak" | "strong";
}

export interface ObliqueShockResult {
  upstreamMach: number;
  downstreamMach: number;
  waveAngle: number;
  deflectionAngle: number;
  pressureRatio: number;
  temperatureRatio: number;
  densityRatio: number;
  stagnationPressureRatio: number;
  machAngle: number;
  maxDeflectionAngle: number;
  gamma: number;
}

export interface MaxDeflectionResult {
  upstreamMach: number;
  gamma: number;
  maxTheta: number;
  betaAtMaxTheta: number;
}

function assertSupersonic(mach: number) {
  if (mach <= 1) {
    throw new Error("Upstream Mach number must be greater than 1.");
  }
}

function assertGamma(gamma: number) {
  if (gamma <= 1) {
    throw new Error("Specific heat ratio must be greater than 1.");
  }
}

function thetaFromBeta(mach: number, betaRad: number, gamma: number) {
  const sinBeta = Math.sin(betaRad);
  const numerator = 2 * (Math.cos(betaRad) / sinBeta) * (mach ** 2 * sinBeta ** 2 - 1);
  const denominator = mach ** 2 * (gamma + Math.cos(2 * betaRad)) + 2;
  return Math.atan(numerator / denominator);
}

export function calculateMaxDeflectionAngle(upstreamMach: number, gamma = 1.4): MaxDeflectionResult {
  assertSupersonic(upstreamMach);
  assertGamma(gamma);

  const machAngleRad = Math.asin(1 / upstreamMach);
  let maxThetaRad = 0;
  let betaAtMaxThetaRad = machAngleRad;

  for (let index = 0; index <= 2400; index++) {
    const betaRad = machAngleRad + TOLERANCE + (index / 2400) * (Math.PI / 2 - machAngleRad - 2 * TOLERANCE);
    const thetaRad = thetaFromBeta(upstreamMach, betaRad, gamma);
    if (Number.isFinite(thetaRad) && thetaRad > maxThetaRad) {
      maxThetaRad = thetaRad;
      betaAtMaxThetaRad = betaRad;
    }
  }

  return {
    upstreamMach,
    gamma,
    maxTheta: maxThetaRad * RAD_TO_DEG,
    betaAtMaxTheta: betaAtMaxThetaRad * RAD_TO_DEG,
  };
}

function findBeta(upstreamMach: number, thetaRad: number, gamma: number, solution: "weak" | "strong") {
  const machAngleRad = Math.asin(1 / upstreamMach);
  const { betaAtMaxTheta } = calculateMaxDeflectionAngle(upstreamMach, gamma);
  const betaAtMaxThetaRad = betaAtMaxTheta * DEG_TO_RAD;
  const lower = solution === "weak" ? machAngleRad + TOLERANCE : betaAtMaxThetaRad + TOLERANCE;
  const upper = solution === "weak" ? betaAtMaxThetaRad - TOLERANCE : Math.PI / 2 - TOLERANCE;

  let bestBeta = lower;
  let bestError = Number.POSITIVE_INFINITY;
  for (let index = 0; index <= 1600; index++) {
    const betaRad = lower + (index / 1600) * (upper - lower);
    const error = Math.abs(thetaFromBeta(upstreamMach, betaRad, gamma) - thetaRad);
    if (error < bestError) {
      bestError = error;
      bestBeta = betaRad;
    }
  }

  return bestBeta;
}

export function calculateObliqueShock(input: ObliqueShockInput): ObliqueShockResult {
  const gamma = input.gamma ?? 1.4;
  const solution = input.solution ?? "weak";

  assertSupersonic(input.upstreamMach);
  assertGamma(gamma);
  if (input.deflectionAngleDeg < 0) {
    throw new Error("Deflection angle cannot be negative.");
  }

  const machAngleRad = Math.asin(1 / input.upstreamMach);
  const maxDeflection = calculateMaxDeflectionAngle(input.upstreamMach, gamma);
  if (input.deflectionAngleDeg > maxDeflection.maxTheta + 1e-8) {
    throw new Error("Deflection angle exceeds the attached-shock maximum for these inputs.");
  }

  if (input.deflectionAngleDeg === 0) {
    return {
      upstreamMach: input.upstreamMach,
      downstreamMach: input.upstreamMach,
      waveAngle: machAngleRad * RAD_TO_DEG,
      deflectionAngle: 0,
      pressureRatio: 1,
      temperatureRatio: 1,
      densityRatio: 1,
      stagnationPressureRatio: 1,
      machAngle: machAngleRad * RAD_TO_DEG,
      maxDeflectionAngle: maxDeflection.maxTheta,
      gamma,
    };
  }

  const thetaRad = input.deflectionAngleDeg * DEG_TO_RAD;
  const betaRad = findBeta(input.upstreamMach, thetaRad, gamma, solution);
  const normalMachSquared = input.upstreamMach ** 2 * Math.sin(betaRad) ** 2;
  const pressureRatio = (2 * gamma * normalMachSquared - (gamma - 1)) / (gamma + 1);
  const densityRatio = ((gamma + 1) * normalMachSquared) / ((gamma - 1) * normalMachSquared + 2);
  const temperatureRatio = pressureRatio / densityRatio;
  const downstreamNormalMach = Math.sqrt(
    (1 + ((gamma - 1) / 2) * normalMachSquared) / (gamma * normalMachSquared - (gamma - 1) / 2),
  );
  const downstreamMach = downstreamNormalMach / Math.sin(betaRad - thetaRad);
  const stagnationPressureRatio =
    (((gamma + 1) * normalMachSquared) / ((gamma - 1) * normalMachSquared + 2)) ** (gamma / (gamma - 1)) *
    ((gamma + 1) / (2 * gamma * normalMachSquared - (gamma - 1))) ** (1 / (gamma - 1));

  return {
    upstreamMach: input.upstreamMach,
    downstreamMach,
    waveAngle: betaRad * RAD_TO_DEG,
    deflectionAngle: input.deflectionAngleDeg,
    pressureRatio,
    temperatureRatio,
    densityRatio,
    stagnationPressureRatio,
    machAngle: machAngleRad * RAD_TO_DEG,
    maxDeflectionAngle: maxDeflection.maxTheta,
    gamma,
  };
}

export const obliqueShockTools: ToolManifest = {
  toolKey: "oblique-shock",
  tags: ["aerodynamics", "compressible-flow", "shock", "supersonic"],
  operations: [
    {
      operation: "calculateObliqueShock",
      description:
        "Compute weak or strong attached oblique-shock properties from upstream Mach, flow deflection, and gamma.",
      inputSchema: z.object({
        upstreamMach: z.number().gt(1),
        deflectionAngleDeg: z.number().nonnegative(),
        gamma: z.number().gt(1).optional(),
        solution: z.enum(["weak", "strong"]).optional(),
      }),
      execute: (input) => calculateObliqueShock(input),
    },
    {
      operation: "calculateMaxDeflectionAngle",
      description: "Compute the maximum attached-shock deflection angle for upstream Mach number and gamma.",
      inputSchema: z.object({
        upstreamMach: z.number().gt(1),
        gamma: z.number().gt(1).optional(),
      }),
      execute: (input) => calculateMaxDeflectionAngle(input.upstreamMach, input.gamma),
    },
  ],
};
