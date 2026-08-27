import { z } from "zod";
import type { ToolManifest } from "../types";

const RAD_TO_DEG = 180 / Math.PI;
const DEG_TO_RAD = Math.PI / 180;

export interface PrandtlMeyerFunctionInput {
  mach: number;
  gamma?: number;
}

export interface PrandtlMeyerFunctionResult {
  mach: number;
  gamma: number;
  prandtlMeyerAngleDeg: number;
  machAngleDeg: number;
}

export interface ExpansionFanInput {
  upstreamMach: number;
  turnAngleDeg: number;
  gamma?: number;
}

export interface ExpansionFanResult extends PrandtlMeyerFunctionResult {
  upstreamMach: number;
  downstreamMach: number;
  turnAngleDeg: number;
  upstreamPrandtlMeyerAngleDeg: number;
  downstreamPrandtlMeyerAngleDeg: number;
  upstreamMachAngleDeg: number;
  downstreamMachAngleDeg: number;
}

function assertSupersonic(mach: number) {
  if (mach <= 1) {
    throw new Error("Mach number must be greater than 1.");
  }
}

function assertGamma(gamma: number) {
  if (gamma <= 1) {
    throw new Error("Specific heat ratio must be greater than 1.");
  }
}

export function calculatePrandtlMeyerFunction(input: PrandtlMeyerFunctionInput): PrandtlMeyerFunctionResult {
  const gamma = input.gamma ?? 1.4;
  assertSupersonic(input.mach);
  assertGamma(gamma);

  const machTerm = Math.sqrt(input.mach ** 2 - 1);
  const nuRad =
    Math.sqrt((gamma + 1) / (gamma - 1)) * Math.atan(Math.sqrt(((gamma - 1) / (gamma + 1)) * (input.mach ** 2 - 1))) -
    Math.atan(machTerm);

  return {
    mach: input.mach,
    gamma,
    prandtlMeyerAngleDeg: nuRad * RAD_TO_DEG,
    machAngleDeg: Math.asin(1 / input.mach) * RAD_TO_DEG,
  };
}

export function solveMachFromPrandtlMeyerAngle(prandtlMeyerAngleDeg: number, gamma = 1.4): PrandtlMeyerFunctionResult {
  assertGamma(gamma);
  if (prandtlMeyerAngleDeg < 0) {
    throw new Error("Prandtl-Meyer angle cannot be negative.");
  }

  let lower = 1 + 1e-9;
  let upper = 80;
  const upperAngle = calculatePrandtlMeyerFunction({ mach: upper, gamma }).prandtlMeyerAngleDeg;
  if (prandtlMeyerAngleDeg > upperAngle) {
    throw new Error("Prandtl-Meyer angle is above the supported Mach range.");
  }

  for (let index = 0; index < 100; index++) {
    const mid = (lower + upper) / 2;
    const angle = calculatePrandtlMeyerFunction({ mach: mid, gamma }).prandtlMeyerAngleDeg;
    if (angle < prandtlMeyerAngleDeg) {
      lower = mid;
    } else {
      upper = mid;
    }
  }

  return calculatePrandtlMeyerFunction({ mach: (lower + upper) / 2, gamma });
}

export function calculateExpansionFan(input: ExpansionFanInput): ExpansionFanResult {
  const gamma = input.gamma ?? 1.4;
  assertSupersonic(input.upstreamMach);
  assertGamma(gamma);
  if (input.turnAngleDeg < 0) {
    throw new Error("Turn angle cannot be negative for an expansion fan.");
  }

  const upstream = calculatePrandtlMeyerFunction({ mach: input.upstreamMach, gamma });
  const downstreamPrandtlMeyerAngleDeg = upstream.prandtlMeyerAngleDeg + input.turnAngleDeg;
  const downstream = solveMachFromPrandtlMeyerAngle(downstreamPrandtlMeyerAngleDeg, gamma);

  return {
    mach: downstream.mach,
    gamma,
    prandtlMeyerAngleDeg: downstream.prandtlMeyerAngleDeg,
    machAngleDeg: downstream.machAngleDeg,
    upstreamMach: input.upstreamMach,
    downstreamMach: downstream.mach,
    turnAngleDeg: input.turnAngleDeg,
    upstreamPrandtlMeyerAngleDeg: upstream.prandtlMeyerAngleDeg,
    downstreamPrandtlMeyerAngleDeg,
    upstreamMachAngleDeg: upstream.machAngleDeg,
    downstreamMachAngleDeg: downstream.machAngleDeg,
  };
}

export const prandtlMeyerExpansionTools: ToolManifest = {
  toolKey: "prandtl-meyer-expansion",
  tags: ["aerodynamics", "compressible-flow", "supersonic", "expansion"],
  operations: [
    {
      operation: "calculatePrandtlMeyerFunction",
      description: "Compute the Prandtl-Meyer function and Mach angle for a supersonic Mach number.",
      inputSchema: z.object({ mach: z.number().gt(1), gamma: z.number().gt(1).optional() }),
      execute: (input) => calculatePrandtlMeyerFunction(input),
    },
    {
      operation: "calculateExpansionFan",
      description: "Compute downstream Mach number after a centered Prandtl-Meyer expansion turn.",
      inputSchema: z.object({
        upstreamMach: z.number().gt(1),
        turnAngleDeg: z.number().nonnegative(),
        gamma: z.number().gt(1).optional(),
      }),
      execute: (input) => calculateExpansionFan(input),
    },
  ],
};
