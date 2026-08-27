import { z } from "zod";
import type { ToolManifest } from "../types";

export interface DragPolarEstimateResult {
  liftCoefficient1: number;
  dragCoefficient1: number;
  liftCoefficient2: number;
  dragCoefficient2: number;
  targetLiftCoefficient: number;
  zeroLiftDragCoefficient: number;
  inducedDragFactor: number;
  targetDragCoefficient: number;
  maximumLiftToDragRatio: number;
  optimumLiftCoefficient: number;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function estimateDragPolar(input: {
  liftCoefficient1: number;
  dragCoefficient1: number;
  liftCoefficient2: number;
  dragCoefficient2: number;
  targetLiftCoefficient: number;
}): DragPolarEstimateResult {
  ensureFinite(input.liftCoefficient1, "First lift coefficient");
  ensureFinite(input.liftCoefficient2, "Second lift coefficient");
  ensureFinite(input.targetLiftCoefficient, "Target lift coefficient");

  if (input.dragCoefficient1 <= 0 || input.dragCoefficient2 <= 0) {
    throw new Error("Drag coefficients must be positive.");
  }

  const denominator = input.liftCoefficient2 ** 2 - input.liftCoefficient1 ** 2;
  if (Math.abs(denominator) < 1e-12) {
    throw new Error("Lift coefficient points must have different squared values.");
  }

  const inducedDragFactor = (input.dragCoefficient2 - input.dragCoefficient1) / denominator;
  const zeroLiftDragCoefficient = input.dragCoefficient1 - inducedDragFactor * input.liftCoefficient1 ** 2;

  if (inducedDragFactor <= 0 || zeroLiftDragCoefficient <= 0) {
    throw new Error("Input points must imply positive CD0 and induced drag factor.");
  }

  const targetDragCoefficient = zeroLiftDragCoefficient + inducedDragFactor * input.targetLiftCoefficient ** 2;
  const optimumLiftCoefficient = Math.sqrt(zeroLiftDragCoefficient / inducedDragFactor);

  return {
    liftCoefficient1: input.liftCoefficient1,
    dragCoefficient1: input.dragCoefficient1,
    liftCoefficient2: input.liftCoefficient2,
    dragCoefficient2: input.dragCoefficient2,
    targetLiftCoefficient: input.targetLiftCoefficient,
    zeroLiftDragCoefficient,
    inducedDragFactor,
    targetDragCoefficient,
    maximumLiftToDragRatio: 1 / (2 * Math.sqrt(zeroLiftDragCoefficient * inducedDragFactor)),
    optimumLiftCoefficient,
  };
}

export const dragPolarEstimatorTools: ToolManifest = {
  toolKey: "drag-polar-estimator",
  tags: ["aerodynamics", "drag-polar", "parabolic-drag", "lift-to-drag"],
  operations: [
    {
      operation: "estimateDragPolar",
      description: "Estimate CD0 and induced drag factor from two CD versus CL points using a parabolic drag polar.",
      inputSchema: z.object({
        liftCoefficient1: z.number(),
        dragCoefficient1: z.number().positive(),
        liftCoefficient2: z.number(),
        dragCoefficient2: z.number().positive(),
        targetLiftCoefficient: z.number(),
      }),
      execute: (input) => estimateDragPolar(input),
    },
  ],
};
