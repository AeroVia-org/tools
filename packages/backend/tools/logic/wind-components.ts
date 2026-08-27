import { z } from "zod";
import type { ToolManifest } from "../types";

export interface WindComponentsResult {
  runwayHeadingDeg: number;
  windFromDeg: number;
  windSpeedKt: number;
  relativeWindAngleDeg: number;
  headwindComponentKt: number;
  crosswindComponentKt: number;
  crosswindDirection: "from-left" | "from-right" | "none";
}

const normalize180 = (degrees: number) => {
  const normalized = ((degrees + 180) % 360) - 180;
  return normalized === -180 ? 180 : normalized;
};

export function calculateWindComponents(input: {
  runwayHeadingDeg: number;
  windFromDeg: number;
  windSpeedKt: number;
}): WindComponentsResult {
  if (!Number.isFinite(input.runwayHeadingDeg) || input.runwayHeadingDeg < 0 || input.runwayHeadingDeg >= 360) {
    throw new Error("Runway heading must be at least 0 and less than 360 degrees.");
  }

  if (!Number.isFinite(input.windFromDeg) || input.windFromDeg < 0 || input.windFromDeg >= 360) {
    throw new Error("Wind direction must be at least 0 and less than 360 degrees.");
  }

  if (!Number.isFinite(input.windSpeedKt) || input.windSpeedKt < 0) {
    throw new Error("Wind speed must be finite and non-negative.");
  }

  const relativeWindAngleDeg = normalize180(input.windFromDeg - input.runwayHeadingDeg);
  const relativeWindAngleRad = (relativeWindAngleDeg * Math.PI) / 180;
  const crosswindComponentKt = input.windSpeedKt * Math.sin(relativeWindAngleRad);

  return {
    runwayHeadingDeg: input.runwayHeadingDeg,
    windFromDeg: input.windFromDeg,
    windSpeedKt: input.windSpeedKt,
    relativeWindAngleDeg,
    headwindComponentKt: input.windSpeedKt * Math.cos(relativeWindAngleRad),
    crosswindComponentKt,
    crosswindDirection:
      Math.abs(crosswindComponentKt) < 1e-12 ? "none" : crosswindComponentKt > 0 ? "from-right" : "from-left",
  };
}

export const windComponentsCalculatorTools: ToolManifest = {
  toolKey: "wind-components",
  tags: ["navigation", "wind", "runway", "crosswind", "headwind"],
  operations: [
    {
      operation: "calculateWindComponents",
      description: "Calculate headwind/tailwind and crosswind components for runway operations.",
      inputSchema: z.object({
        runwayHeadingDeg: z.number().min(0).lt(360),
        windFromDeg: z.number().min(0).lt(360),
        windSpeedKt: z.number().min(0),
      }),
      execute: (input) => calculateWindComponents(input),
    },
  ],
};
