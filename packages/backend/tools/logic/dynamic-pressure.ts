import { z } from "zod";
import type { ToolManifest } from "../types";

const SEA_LEVEL_DENSITY_KG_M3 = 1.225;
const MPS_TO_KT = 1.9438444924406048;
const PA_PER_PSF = 47.88025898033584;

export interface DynamicPressureResult {
  velocityMps: number;
  densityKgM3: number;
  densityRatioToSeaLevel: number;
  dynamicPressurePa: number;
  dynamicPressureKpa: number;
  dynamicPressurePsf: number;
  equivalentAirspeedMps: number;
  equivalentAirspeedKt: number;
}

const ensurePositive = (value: number, label: string) => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
};

export function calculateDynamicPressure(input: { velocityMps: number; densityKgM3: number }): DynamicPressureResult {
  ensurePositive(input.velocityMps, "Velocity");
  ensurePositive(input.densityKgM3, "Density");

  const dynamicPressurePa = 0.5 * input.densityKgM3 * input.velocityMps ** 2;
  const equivalentAirspeedMps = Math.sqrt((2 * dynamicPressurePa) / SEA_LEVEL_DENSITY_KG_M3);

  return {
    velocityMps: input.velocityMps,
    densityKgM3: input.densityKgM3,
    densityRatioToSeaLevel: input.densityKgM3 / SEA_LEVEL_DENSITY_KG_M3,
    dynamicPressurePa,
    dynamicPressureKpa: dynamicPressurePa / 1000,
    dynamicPressurePsf: dynamicPressurePa / PA_PER_PSF,
    equivalentAirspeedMps,
    equivalentAirspeedKt: equivalentAirspeedMps * MPS_TO_KT,
  };
}

export const dynamicPressureCalculatorTools: ToolManifest = {
  toolKey: "dynamic-pressure",
  tags: ["flight", "aerodynamics", "dynamic-pressure", "eas", "qbar"],
  operations: [
    {
      operation: "calculateDynamicPressure",
      description: "Calculate dynamic pressure and sea-level equivalent airspeed from velocity and density.",
      inputSchema: z.object({
        velocityMps: z.number().positive(),
        densityKgM3: z.number().positive(),
      }),
      execute: (input) => calculateDynamicPressure(input),
    },
  ],
};
