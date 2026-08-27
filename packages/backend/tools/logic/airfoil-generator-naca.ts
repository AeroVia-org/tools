import { z } from "zod";
import type { ToolManifest } from "../types";

export interface NacaAirfoilInput {
  code: string;
  pointCount?: number;
  closedTrailingEdge?: boolean;
}

export interface NacaAirfoilPoint {
  x: number;
  upperX: number;
  upperY: number;
  lowerX: number;
  lowerY: number;
  camberY: number;
  halfThickness: number;
}

export interface NacaAirfoilResult {
  code: string;
  maximumCamber: number;
  maximumCamberLocation: number;
  maximumThickness: number;
  pointCount: number;
  closedTrailingEdge: boolean;
  points: NacaAirfoilPoint[];
}

function parseNaca4(code: string) {
  const normalized = code.trim().replace(/^naca[-\s]?/i, "");
  if (!/^\d{4}$/.test(normalized)) {
    throw new Error("Only NACA 4-digit airfoils are supported, such as 2412.");
  }

  return {
    code: normalized,
    maximumCamber: Number(normalized[0]) / 100,
    maximumCamberLocation: Number(normalized[1]) / 10,
    maximumThickness: Number(normalized.slice(2)) / 100,
  };
}

export function generateNaca4Airfoil(input: NacaAirfoilInput): NacaAirfoilResult {
  const parsed = parseNaca4(input.code);
  const pointCount = input.pointCount ?? 51;
  const closedTrailingEdge = input.closedTrailingEdge ?? false;
  if (!Number.isInteger(pointCount) || pointCount < 5 || pointCount > 201) {
    throw new Error("Point count must be an integer from 5 to 201.");
  }

  const trailingEdgeCoefficient = closedTrailingEdge ? -0.1036 : -0.1015;
  const points = Array.from({ length: pointCount }, (_, index) => {
    const beta = (Math.PI * index) / (pointCount - 1);
    const x = (1 - Math.cos(beta)) / 2;
    const halfThickness =
      5 *
      parsed.maximumThickness *
      (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x ** 2 + 0.2843 * x ** 3 + trailingEdgeCoefficient * x ** 4);

    let camberY = 0;
    let camberSlope = 0;
    if (parsed.maximumCamber > 0 && parsed.maximumCamberLocation > 0 && x < parsed.maximumCamberLocation) {
      camberY =
        (parsed.maximumCamber / parsed.maximumCamberLocation ** 2) * (2 * parsed.maximumCamberLocation * x - x ** 2);
      camberSlope =
        ((2 * parsed.maximumCamber) / parsed.maximumCamberLocation ** 2) * (parsed.maximumCamberLocation - x);
    } else if (parsed.maximumCamber > 0 && parsed.maximumCamberLocation > 0) {
      camberY =
        (parsed.maximumCamber / (1 - parsed.maximumCamberLocation) ** 2) *
        (1 - 2 * parsed.maximumCamberLocation + 2 * parsed.maximumCamberLocation * x - x ** 2);
      camberSlope =
        ((2 * parsed.maximumCamber) / (1 - parsed.maximumCamberLocation) ** 2) * (parsed.maximumCamberLocation - x);
    }

    const theta = Math.atan(camberSlope);
    return {
      x,
      upperX: x - halfThickness * Math.sin(theta),
      upperY: camberY + halfThickness * Math.cos(theta),
      lowerX: x + halfThickness * Math.sin(theta),
      lowerY: camberY - halfThickness * Math.cos(theta),
      camberY,
      halfThickness,
    };
  });

  return {
    ...parsed,
    pointCount,
    closedTrailingEdge,
    points,
  };
}

export const airfoilGeneratorNacaTools: ToolManifest = {
  toolKey: "airfoil-generator-naca",
  tags: ["aerodynamics", "airfoil", "naca", "geometry"],
  operations: [
    {
      operation: "generateNaca4Airfoil",
      description: "Generate NACA 4-digit airfoil coordinates using the standard thickness and camber equations.",
      inputSchema: z.object({
        code: z.string().regex(/^(naca[-\s]?)?\d{4}$/i),
        pointCount: z.number().int().min(5).max(201).optional(),
        closedTrailingEdge: z.boolean().optional(),
      }),
      execute: (input) => generateNaca4Airfoil(input),
    },
  ],
};
