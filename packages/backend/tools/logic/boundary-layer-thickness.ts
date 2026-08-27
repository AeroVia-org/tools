import { z } from "zod";
import type { ToolManifest } from "../types";

export interface BoundaryLayerThicknessResult {
  distanceFromLeadingEdgeM: number;
  velocityMps: number;
  densityKgM3: number;
  dynamicViscosityPaS: number;
  reynoldsNumberX: number;
  laminarThicknessM: number;
  turbulentThicknessM: number;
  laminarSkinFriction: number;
  turbulentSkinFriction: number;
}

export function calculateBoundaryLayerThickness(input: {
  distanceFromLeadingEdgeM: number;
  velocityMps: number;
  densityKgM3: number;
  dynamicViscosityPaS: number;
}): BoundaryLayerThicknessResult {
  if (!Number.isFinite(input.distanceFromLeadingEdgeM)) {
    throw new Error("Distance from leading edge must be finite.");
  }

  if (input.distanceFromLeadingEdgeM <= 0) {
    throw new Error("Distance from leading edge must be greater than 0.");
  }

  if (!Number.isFinite(input.velocityMps)) {
    throw new Error("Freestream velocity must be finite.");
  }

  if (input.velocityMps <= 0) {
    throw new Error("Freestream velocity must be greater than 0.");
  }

  if (!Number.isFinite(input.densityKgM3)) {
    throw new Error("Density must be finite.");
  }

  if (input.densityKgM3 <= 0) {
    throw new Error("Density must be greater than 0.");
  }

  if (!Number.isFinite(input.dynamicViscosityPaS)) {
    throw new Error("Dynamic viscosity must be finite.");
  }

  if (input.dynamicViscosityPaS <= 0) {
    throw new Error("Dynamic viscosity must be greater than 0.");
  }

  const reynoldsNumberX =
    (input.densityKgM3 * input.velocityMps * input.distanceFromLeadingEdgeM) / input.dynamicViscosityPaS;
  const laminarThicknessM = (5 * input.distanceFromLeadingEdgeM) / Math.sqrt(reynoldsNumberX);
  const turbulentThicknessM = (0.37 * input.distanceFromLeadingEdgeM) / reynoldsNumberX ** 0.2;
  const laminarSkinFriction = 1.328 / Math.sqrt(reynoldsNumberX);
  const turbulentSkinFriction = 0.074 / reynoldsNumberX ** 0.2;

  return {
    distanceFromLeadingEdgeM: input.distanceFromLeadingEdgeM,
    velocityMps: input.velocityMps,
    densityKgM3: input.densityKgM3,
    dynamicViscosityPaS: input.dynamicViscosityPaS,
    reynoldsNumberX,
    laminarThicknessM,
    turbulentThicknessM,
    laminarSkinFriction,
    turbulentSkinFriction,
  };
}

export const boundaryLayerThicknessTools: ToolManifest = {
  toolKey: "boundary-layer-thickness",
  tags: ["aerodynamics", "boundary-layer", "flat-plate"],
  operations: [
    {
      operation: "calculateBoundaryLayerThickness",
      description: "Estimate laminar and turbulent flat-plate boundary-layer thickness and skin-friction coefficients.",
      inputSchema: z.object({
        distanceFromLeadingEdgeM: z.number().gt(0),
        velocityMps: z.number().gt(0),
        densityKgM3: z.number().gt(0),
        dynamicViscosityPaS: z.number().gt(0),
      }),
      execute: (input) => calculateBoundaryLayerThickness(input),
    },
  ],
};
