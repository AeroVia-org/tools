import { z } from "zod";
import type { ToolManifest } from "../types";

export interface StaticMarginCalculatorResult {
  centerOfGravityM: number;
  neutralPointM: number;
  referenceLengthM: number;
  cgToNeutralPointM: number;
  centerOfGravityReferenceLengths: number;
  neutralPointReferenceLengths: number;
  staticMargin: number;
  staticMarginPercent: number;
  isStaticallyStable: boolean;
  stabilityState: "stable" | "neutral" | "unstable";
}

export function calculateStaticMarginCalculator(input: {
  centerOfGravityM: number;
  neutralPointM: number;
  referenceLengthM: number;
}): StaticMarginCalculatorResult {
  if (!Number.isFinite(input.centerOfGravityM)) {
    throw new Error("Center of gravity must be finite.");
  }

  if (!Number.isFinite(input.neutralPointM)) {
    throw new Error("Neutral point must be finite.");
  }

  if (!Number.isFinite(input.referenceLengthM)) {
    throw new Error("Reference length must be finite.");
  }

  if (input.referenceLengthM <= 0) {
    throw new Error("Reference length must be greater than 0.");
  }

  const cgToNeutralPointM = input.neutralPointM - input.centerOfGravityM;
  const staticMargin = cgToNeutralPointM / input.referenceLengthM;
  const stabilityState = staticMargin > 0 ? "stable" : staticMargin < 0 ? "unstable" : "neutral";

  return {
    centerOfGravityM: input.centerOfGravityM,
    neutralPointM: input.neutralPointM,
    referenceLengthM: input.referenceLengthM,
    cgToNeutralPointM,
    centerOfGravityReferenceLengths: input.centerOfGravityM / input.referenceLengthM,
    neutralPointReferenceLengths: input.neutralPointM / input.referenceLengthM,
    staticMargin,
    staticMarginPercent: staticMargin * 100,
    isStaticallyStable: staticMargin > 0,
    stabilityState,
  };
}

export const staticMarginCalculatorTools: ToolManifest = {
  toolKey: "static-margin",
  tags: ["stability", "static-margin", "aircraft", "rocket"],
  operations: [
    {
      operation: "calculateStaticMarginCalculator",
      description:
        "Calculate aircraft or rocket static margin from center of gravity, neutral point, and reference chord/diameter.",
      inputSchema: z.object({
        centerOfGravityM: z.number().finite(),
        neutralPointM: z.number().finite(),
        referenceLengthM: z.number().finite().gt(0),
      }),
      execute: (input) => calculateStaticMarginCalculator(input),
    },
  ],
};
