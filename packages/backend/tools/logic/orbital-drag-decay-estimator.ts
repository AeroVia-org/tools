import { z } from "zod";
import type { ToolManifest } from "../types";

export interface OrbitalDragDecayEstimatorResult {
  orbitRadiusKm: number;
  densityKgM3: number;
  dragCoefficient: number;
  areaM2: number;
  massKg: number;
  gravitationalParameterKm3S2: number;
  orbitalVelocityMps: number;
  orbitalPeriodS: number;
  dragForceN: number;
  dragAccelerationMps2: number;
  decayRateMPerS: number;
  decayRateMPerDay: number;
  decayPerOrbitM: number;
  ballisticCoefficientKgM2: number;
  timeToLoseOneKmDays: number;
}

export function calculateOrbitalDragDecayEstimator(input: {
  orbitRadiusKm: number;
  densityKgM3: number;
  dragCoefficient: number;
  areaM2: number;
  massKg: number;
  gravitationalParameterKm3S2: number;
}): OrbitalDragDecayEstimatorResult {
  if (!Number.isFinite(input.orbitRadiusKm)) {
    throw new Error("Orbit radius must be finite.");
  }

  if (input.orbitRadiusKm <= 0) {
    throw new Error("Orbit radius must be greater than 0.");
  }

  if (!Number.isFinite(input.densityKgM3)) {
    throw new Error("Atmospheric density must be finite.");
  }

  if (input.densityKgM3 <= 0) {
    throw new Error("Atmospheric density must be greater than 0.");
  }

  if (!Number.isFinite(input.dragCoefficient)) {
    throw new Error("Drag coefficient must be finite.");
  }

  if (input.dragCoefficient <= 0) {
    throw new Error("Drag coefficient must be greater than 0.");
  }

  if (!Number.isFinite(input.areaM2)) {
    throw new Error("Reference area must be finite.");
  }

  if (input.areaM2 <= 0) {
    throw new Error("Reference area must be greater than 0.");
  }

  if (!Number.isFinite(input.massKg)) {
    throw new Error("Spacecraft mass must be finite.");
  }

  if (input.massKg <= 0) {
    throw new Error("Spacecraft mass must be greater than 0.");
  }

  if (!Number.isFinite(input.gravitationalParameterKm3S2)) {
    throw new Error("Gravitational parameter must be finite.");
  }

  if (input.gravitationalParameterKm3S2 <= 0) {
    throw new Error("Gravitational parameter must be greater than 0.");
  }

  const radiusM = input.orbitRadiusKm * 1000;
  const muM3S2 = input.gravitationalParameterKm3S2 * 1e9;
  const orbitalVelocityMps = Math.sqrt(muM3S2 / radiusM);
  const orbitalPeriodS = 2 * Math.PI * Math.sqrt(radiusM ** 3 / muM3S2);
  const dragAccelerationMps2 =
    (0.5 * input.densityKgM3 * orbitalVelocityMps ** 2 * input.dragCoefficient * input.areaM2) / input.massKg;
  const dragForceN = dragAccelerationMps2 * input.massKg;
  const decayRateMPerS = (2 * radiusM ** 2 * dragAccelerationMps2 * orbitalVelocityMps) / muM3S2;
  const ballisticCoefficientKgM2 = input.massKg / (input.dragCoefficient * input.areaM2);

  return {
    orbitRadiusKm: input.orbitRadiusKm,
    densityKgM3: input.densityKgM3,
    dragCoefficient: input.dragCoefficient,
    areaM2: input.areaM2,
    massKg: input.massKg,
    gravitationalParameterKm3S2: input.gravitationalParameterKm3S2,
    orbitalVelocityMps,
    orbitalPeriodS,
    dragForceN,
    dragAccelerationMps2,
    decayRateMPerS,
    decayRateMPerDay: decayRateMPerS * 86400,
    decayPerOrbitM: decayRateMPerS * orbitalPeriodS,
    ballisticCoefficientKgM2,
    timeToLoseOneKmDays: 1000 / (decayRateMPerS * 86400),
  };
}

export const orbitalDragDecayEstimatorTools: ToolManifest = {
  toolKey: "orbital-drag-decay-estimator",
  tags: ["orbit", "drag", "decay", "leo"],
  operations: [
    {
      operation: "calculateOrbitalDragDecayEstimator",
      description: "Estimate circular-orbit semi-major-axis decay rate from drag area, mass, density, and velocity.",
      inputSchema: z.object({
        orbitRadiusKm: z.number().gt(0),
        densityKgM3: z.number().gt(0),
        dragCoefficient: z.number().gt(0),
        areaM2: z.number().gt(0),
        massKg: z.number().gt(0),
        gravitationalParameterKm3S2: z.number().gt(0),
      }),
      execute: (input) => calculateOrbitalDragDecayEstimator(input),
    },
  ],
};
