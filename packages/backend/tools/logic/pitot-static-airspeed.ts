import { z } from "zod";
import type { ToolManifest } from "../types";

const MPS_TO_KT = 1.9438444924406048;

export interface PitotStaticAirspeedResult {
  differentialPressurePa: number;
  densityKgM3: number;
  indicatedAirspeedMps: number;
  indicatedAirspeedKt: number;
}

export function calculatePitotStaticAirspeed(input: {
  differentialPressurePa: number;
  densityKgM3: number;
}): PitotStaticAirspeedResult {
  if (!Number.isFinite(input.differentialPressurePa) || input.differentialPressurePa <= 0) {
    throw new Error("Differential pressure must be positive.");
  }

  if (!Number.isFinite(input.densityKgM3) || input.densityKgM3 <= 0) {
    throw new Error("Density must be positive.");
  }

  const indicatedAirspeedMps = Math.sqrt((2 * input.differentialPressurePa) / input.densityKgM3);

  return {
    differentialPressurePa: input.differentialPressurePa,
    densityKgM3: input.densityKgM3,
    indicatedAirspeedMps,
    indicatedAirspeedKt: indicatedAirspeedMps * MPS_TO_KT,
  };
}

export const pitotStaticAirspeedTools: ToolManifest = {
  toolKey: "pitot-static-airspeed",
  tags: ["flight", "pitot-static", "airspeed", "dynamic-pressure"],
  operations: [
    {
      operation: "calculatePitotStaticAirspeed",
      description: "Calculate incompressible pitot-static airspeed from differential pressure and density.",
      inputSchema: z.object({
        differentialPressurePa: z.number().positive(),
        densityKgM3: z.number().positive(),
      }),
      execute: (input) => calculatePitotStaticAirspeed(input),
    },
  ],
};
