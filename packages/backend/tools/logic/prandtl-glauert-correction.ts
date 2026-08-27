import { z } from "zod";
import type { ToolManifest } from "../types";

export interface PrandtlGlauertCorrectionResult {
  mach: number;
  incompressibleLiftCoefficient: number;
  incompressiblePressureCoefficient: number;
  beta: number;
  correctedLiftCoefficient: number;
  correctedPressureCoefficient: number;
  amplificationFactor: number;
}

export function calculatePrandtlGlauertCorrection(input: {
  mach: number;
  incompressibleLiftCoefficient: number;
  incompressiblePressureCoefficient: number;
}): PrandtlGlauertCorrectionResult {
  if (!Number.isFinite(input.mach)) {
    throw new Error("Mach number must be finite.");
  }

  if (input.mach < 0) {
    throw new Error("Mach number must be at least 0.");
  }

  if (input.mach >= 1) {
    throw new Error("Mach number must be less than 1.");
  }

  if (!Number.isFinite(input.incompressibleLiftCoefficient)) {
    throw new Error("Incompressible lift coefficient must be finite.");
  }

  if (!Number.isFinite(input.incompressiblePressureCoefficient)) {
    throw new Error("Incompressible pressure coefficient must be finite.");
  }

  const beta = Math.sqrt(1 - input.mach ** 2);
  const amplificationFactor = 1 / beta;

  return {
    mach: input.mach,
    incompressibleLiftCoefficient: input.incompressibleLiftCoefficient,
    incompressiblePressureCoefficient: input.incompressiblePressureCoefficient,
    beta,
    correctedLiftCoefficient: input.incompressibleLiftCoefficient * amplificationFactor,
    correctedPressureCoefficient: input.incompressiblePressureCoefficient * amplificationFactor,
    amplificationFactor,
  };
}

export const prandtlGlauertCorrectionTools: ToolManifest = {
  toolKey: "prandtl-glauert-correction",
  tags: ["aerodynamics", "compressibility", "subsonic"],
  operations: [
    {
      operation: "calculatePrandtlGlauertCorrection",
      description: "Apply the subsonic Prandtl-Glauert compressibility correction to lift or pressure coefficients.",
      inputSchema: z.object({
        mach: z.number().min(0),
        incompressibleLiftCoefficient: z.number(),
        incompressiblePressureCoefficient: z.number(),
      }),
      execute: (input) => calculatePrandtlGlauertCorrection(input),
    },
  ],
};
