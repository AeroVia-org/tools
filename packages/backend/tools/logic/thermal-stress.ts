import { z } from "zod";
import type { ToolManifest } from "../types";

export interface ThermalStressCalculatorResult {
  elasticModulusGpa: number;
  thermalExpansionMicroPerK: number;
  temperatureChangeK: number;
  areaMm2: number;
  constraintFactor: number;
  freeThermalStrain: number;
  preventedThermalStrain: number;
  actualThermalStrain: number;
  freeExpansionPerMeterMm: number;
  preventedExpansionPerMeterMm: number;
  actualExpansionPerMeterMm: number;
  thermalStressMpa: number;
  thermalStressMagnitudeMpa: number;
  thermalForceN: number;
  thermalForceMagnitudeN: number;
  stressSense: "compression" | "tension" | "none";
}

export function calculateThermalStressCalculator(input: {
  elasticModulusGpa: number;
  thermalExpansionMicroPerK: number;
  temperatureChangeK: number;
  areaMm2: number;
  constraintFactor: number;
}): ThermalStressCalculatorResult {
  if (!Number.isFinite(input.elasticModulusGpa)) {
    throw new Error("Elastic modulus must be finite.");
  }

  if (input.elasticModulusGpa <= 0) {
    throw new Error("Elastic modulus must be greater than 0.");
  }

  if (!Number.isFinite(input.thermalExpansionMicroPerK)) {
    throw new Error("Thermal expansion must be finite.");
  }

  if (input.thermalExpansionMicroPerK <= 0) {
    throw new Error("Thermal expansion must be greater than 0.");
  }

  if (!Number.isFinite(input.temperatureChangeK)) {
    throw new Error("Temperature change must be finite.");
  }

  if (!Number.isFinite(input.areaMm2)) {
    throw new Error("Area must be finite.");
  }

  if (input.areaMm2 <= 0) {
    throw new Error("Area must be greater than 0.");
  }

  if (!Number.isFinite(input.constraintFactor)) {
    throw new Error("Constraint factor must be finite.");
  }

  if (input.constraintFactor < 0) {
    throw new Error("Constraint factor must be at least 0.");
  }

  if (input.constraintFactor > 1) {
    throw new Error("Constraint factor must be no more than 1.");
  }

  const freeThermalStrain = input.thermalExpansionMicroPerK * 1e-6 * input.temperatureChangeK;
  const preventedThermalStrain = freeThermalStrain * input.constraintFactor;
  const actualThermalStrain = freeThermalStrain - preventedThermalStrain;
  const thermalStressPa = input.elasticModulusGpa * 1e9 * preventedThermalStrain;
  const thermalForceN = thermalStressPa * input.areaMm2 * 1e-6;
  const stressSense =
    Math.abs(thermalStressPa) < Number.EPSILON ? "none" : thermalStressPa > 0 ? "compression" : "tension";

  return {
    elasticModulusGpa: input.elasticModulusGpa,
    thermalExpansionMicroPerK: input.thermalExpansionMicroPerK,
    temperatureChangeK: input.temperatureChangeK,
    areaMm2: input.areaMm2,
    constraintFactor: input.constraintFactor,
    freeThermalStrain,
    preventedThermalStrain,
    actualThermalStrain,
    freeExpansionPerMeterMm: freeThermalStrain * 1000,
    preventedExpansionPerMeterMm: preventedThermalStrain * 1000,
    actualExpansionPerMeterMm: actualThermalStrain * 1000,
    thermalStressMpa: thermalStressPa / 1e6,
    thermalStressMagnitudeMpa: Math.abs(thermalStressPa / 1e6),
    thermalForceN,
    thermalForceMagnitudeN: Math.abs(thermalForceN),
    stressSense,
  };
}

export const thermalStressCalculatorTools: ToolManifest = {
  toolKey: "thermal-stress",
  tags: ["structures", "thermal-stress", "materials"],
  operations: [
    {
      operation: "calculateThermalStressCalculator",
      description:
        "Estimate constrained thermal stress and force from modulus, expansion coefficient, temperature change, and area.",
      inputSchema: z.object({
        elasticModulusGpa: z.number().gt(0),
        thermalExpansionMicroPerK: z.number().gt(0),
        temperatureChangeK: z.number(),
        areaMm2: z.number().gt(0),
        constraintFactor: z.number().min(0).max(1),
      }),
      execute: (input) => calculateThermalStressCalculator(input),
    },
  ],
};
