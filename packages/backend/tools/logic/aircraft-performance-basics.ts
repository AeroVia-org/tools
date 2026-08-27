import { z } from "zod";
import type { ToolManifest } from "../types";

export interface DragPolarInput {
  zeroLiftDragCoefficient: number;
  aspectRatio: number;
  oswaldEfficiency: number;
  weightN: number;
  wingAreaM2: number;
  airDensityKgM3: number;
}

export interface DragPolarResult {
  zeroLiftDragCoefficient: number;
  aspectRatio: number;
  oswaldEfficiency: number;
  inducedDragFactor: number;
  optimumLiftCoefficient: number;
  maximumLiftToDragRatio: number;
  minimumDragSpeedMps: number;
  minimumPowerSpeedMps: number;
  dragAtMinimumDragN: number;
  powerAtMinimumDragW: number;
}

export interface SpeedPerformanceInput extends DragPolarInput {
  trueAirspeedMps: number;
}

export interface SpeedPerformanceResult extends DragPolarResult {
  trueAirspeedMps: number;
  liftCoefficient: number;
  dragCoefficient: number;
  parasiteDragCoefficient: number;
  inducedDragCoefficient: number;
  liftToDragRatio: number;
  dragN: number;
  powerRequiredW: number;
}

export interface PerformanceCurveInput extends DragPolarInput {
  minSpeedMps: number;
  maxSpeedMps: number;
  pointCount?: number;
}

export interface PerformanceCurveResult {
  points: Array<{
    trueAirspeedMps: number;
    liftCoefficient: number;
    dragCoefficient: number;
    liftToDragRatio: number;
    dragN: number;
    powerRequiredW: number;
  }>;
  optimum: DragPolarResult;
}

function assertPositive(value: number, label: string) {
  if (value <= 0) {
    throw new Error(`${label} must be positive.`);
  }
}

function validateDragPolarInput(input: DragPolarInput) {
  assertPositive(input.zeroLiftDragCoefficient, "Zero-lift drag coefficient");
  assertPositive(input.aspectRatio, "Aspect ratio");
  assertPositive(input.oswaldEfficiency, "Oswald efficiency");
  assertPositive(input.weightN, "Weight");
  assertPositive(input.wingAreaM2, "Wing area");
  assertPositive(input.airDensityKgM3, "Air density");
}

export function calculateDragPolarPerformance(input: DragPolarInput): DragPolarResult {
  validateDragPolarInput(input);

  const inducedDragFactor = 1 / (Math.PI * input.aspectRatio * input.oswaldEfficiency);
  const optimumLiftCoefficient = Math.sqrt(input.zeroLiftDragCoefficient / inducedDragFactor);
  const maximumLiftToDragRatio = 1 / (2 * Math.sqrt(input.zeroLiftDragCoefficient * inducedDragFactor));
  const minimumDragSpeedMps = Math.sqrt(
    (2 * input.weightN) / (input.airDensityKgM3 * input.wingAreaM2 * optimumLiftCoefficient),
  );
  const minimumPowerSpeedMps = minimumDragSpeedMps / Math.pow(3, 0.25);
  const dragAtMinimumDragN = input.weightN / maximumLiftToDragRatio;

  return {
    zeroLiftDragCoefficient: input.zeroLiftDragCoefficient,
    aspectRatio: input.aspectRatio,
    oswaldEfficiency: input.oswaldEfficiency,
    inducedDragFactor,
    optimumLiftCoefficient,
    maximumLiftToDragRatio,
    minimumDragSpeedMps,
    minimumPowerSpeedMps,
    dragAtMinimumDragN,
    powerAtMinimumDragW: dragAtMinimumDragN * minimumDragSpeedMps,
  };
}

export function calculatePerformanceAtSpeed(input: SpeedPerformanceInput): SpeedPerformanceResult {
  validateDragPolarInput(input);
  assertPositive(input.trueAirspeedMps, "True airspeed");

  const optimum = calculateDragPolarPerformance(input);
  const dynamicPressure = 0.5 * input.airDensityKgM3 * input.trueAirspeedMps ** 2;
  const liftCoefficient = input.weightN / (dynamicPressure * input.wingAreaM2);
  const inducedDragCoefficient = optimum.inducedDragFactor * liftCoefficient ** 2;
  const dragCoefficient = input.zeroLiftDragCoefficient + inducedDragCoefficient;
  const liftToDragRatio = liftCoefficient / dragCoefficient;
  const dragN = dynamicPressure * input.wingAreaM2 * dragCoefficient;

  return {
    ...optimum,
    trueAirspeedMps: input.trueAirspeedMps,
    liftCoefficient,
    dragCoefficient,
    parasiteDragCoefficient: input.zeroLiftDragCoefficient,
    inducedDragCoefficient,
    liftToDragRatio,
    dragN,
    powerRequiredW: dragN * input.trueAirspeedMps,
  };
}

export function generatePerformanceCurve(input: PerformanceCurveInput): PerformanceCurveResult {
  validateDragPolarInput(input);
  assertPositive(input.minSpeedMps, "Minimum speed");
  assertPositive(input.maxSpeedMps, "Maximum speed");
  if (input.maxSpeedMps <= input.minSpeedMps) {
    throw new Error("Maximum speed must be greater than minimum speed.");
  }

  const pointCount = input.pointCount ?? 40;
  if (!Number.isInteger(pointCount) || pointCount < 5 || pointCount > 120) {
    throw new Error("Point count must be an integer from 5 to 120.");
  }

  const points = Array.from({ length: pointCount }, (_, index) => {
    const trueAirspeedMps =
      input.minSpeedMps + (index / Math.max(pointCount - 1, 1)) * (input.maxSpeedMps - input.minSpeedMps);
    const performance = calculatePerformanceAtSpeed({ ...input, trueAirspeedMps });
    return {
      trueAirspeedMps,
      liftCoefficient: performance.liftCoefficient,
      dragCoefficient: performance.dragCoefficient,
      liftToDragRatio: performance.liftToDragRatio,
      dragN: performance.dragN,
      powerRequiredW: performance.powerRequiredW,
    };
  });

  return {
    points,
    optimum: calculateDragPolarPerformance(input),
  };
}

const dragPolarSchema = z.object({
  zeroLiftDragCoefficient: z.number().positive(),
  aspectRatio: z.number().positive(),
  oswaldEfficiency: z.number().positive(),
  weightN: z.number().positive(),
  wingAreaM2: z.number().positive(),
  airDensityKgM3: z.number().positive(),
});

export const aircraftPerformanceBasicsTools: ToolManifest = {
  toolKey: "aircraft-performance-basics",
  tags: ["aircraft", "performance", "drag-polar", "lift-to-drag", "power-required"],
  operations: [
    {
      operation: "calculateDragPolarPerformance",
      description: "Compute induced drag factor, maximum L/D, and optimum speeds from a parabolic drag polar.",
      inputSchema: dragPolarSchema,
      execute: (input) => calculateDragPolarPerformance(input),
    },
    {
      operation: "calculatePerformanceAtSpeed",
      description: "Compute CL, CD, L/D, drag, and power required at one true airspeed.",
      inputSchema: dragPolarSchema.extend({
        trueAirspeedMps: z.number().positive(),
      }),
      execute: (input) => calculatePerformanceAtSpeed(input),
    },
    {
      operation: "generatePerformanceCurve",
      description: "Generate drag, power, and L/D curve points across an airspeed range.",
      inputSchema: dragPolarSchema.extend({
        minSpeedMps: z.number().positive(),
        maxSpeedMps: z.number().positive(),
        pointCount: z.number().int().min(5).max(120).optional(),
      }),
      execute: (input) => generatePerformanceCurve(input),
    },
  ],
};
