import { z } from "zod";
import type { ToolManifest } from "../types";

const AIR_DENSITY_SL = 1.225;
const AIR_DYNAMIC_VISCOSITY_SL = 1.789e-5;
const AIR_KINEMATIC_VISCOSITY_SL = 1.46e-5;
const WATER_DENSITY = 998.2;
const WATER_DYNAMIC_VISCOSITY = 1.002e-3;
const WATER_KINEMATIC_VISCOSITY = 1.004e-6;

export const FLUID_PROPERTIES = {
  air: {
    name: "Air",
    density: AIR_DENSITY_SL,
    dynamicViscosity: AIR_DYNAMIC_VISCOSITY_SL,
    kinematicViscosity: AIR_KINEMATIC_VISCOSITY_SL,
  },
  water: {
    name: "Water",
    density: WATER_DENSITY,
    dynamicViscosity: WATER_DYNAMIC_VISCOSITY,
    kinematicViscosity: WATER_KINEMATIC_VISCOSITY,
  },
  custom: {
    name: "Custom Fluid",
    density: AIR_DENSITY_SL,
    dynamicViscosity: AIR_DYNAMIC_VISCOSITY_SL,
    kinematicViscosity: AIR_KINEMATIC_VISCOSITY_SL,
  },
};

export type SphereFluidType = keyof typeof FLUID_PROPERTIES;

export interface FlowConditions {
  diameter: number;
  velocity: number;
  temperature: number;
  fluidType: SphereFluidType;
}

export interface SphereFlowResult {
  reynoldsNumber: number;
  dragCoefficient: number;
  dragForce: number;
  separationAngle: number;
  fluidDensity: number;
  dynamicViscosity: number;
  kinematicViscosity: number;
  flowRegime: string;
  pressureCoefficient: number[];
  wakeLength: number;
  boundaryLayerThickness: number;
}

export function getFluidProperties(temperature: number, fluidType: SphereFluidType) {
  const baseProps = FLUID_PROPERTIES[fluidType];

  if (fluidType === "air") {
    const referenceTemperature = 288.15;
    const sutherlandConstant = 110.4;
    const referenceViscosity = 1.789e-5;
    const dynamicViscosity =
      (referenceViscosity *
        Math.pow(temperature / referenceTemperature, 1.5) *
        (referenceTemperature + sutherlandConstant)) /
      (temperature + sutherlandConstant);
    const gasConstant = 287;
    const pressure = 101325;
    const density = pressure / (gasConstant * temperature);

    return {
      density,
      dynamicViscosity,
      kinematicViscosity: dynamicViscosity / density,
    };
  }

  return baseProps;
}

export function calculateSphereDragCoefficient(reynolds: number): number {
  if (reynolds <= 0) {
    throw new Error("Reynolds number must be positive.");
  }

  if (reynolds < 0.1) {
    return 24 / reynolds;
  }

  if (reynolds < 1) {
    return (24 / reynolds) * (1 + (3 * reynolds) / 16);
  }

  if (reynolds < 1000) {
    return (24 / reynolds) * (1 + 0.15 * Math.pow(reynolds, 0.687)) + 0.42 / (1 + 42500 / Math.pow(reynolds, 1.16));
  }

  if (reynolds < 200000) {
    const logRe = Math.log10(reynolds);
    if (logRe < 4.5) {
      return 0.4;
    }
    if (logRe < 5.0) {
      return 0.4 - (0.2 * (logRe - 4.5)) / 0.5;
    }
    return 0.2;
  }

  return 0.2;
}

export function calculateSphereSeparationAngle(reynolds: number): number {
  if (reynolds <= 0) {
    throw new Error("Reynolds number must be positive.");
  }

  if (reynolds < 1) {
    return 180;
  }
  if (reynolds < 10) {
    return 180 - 10 * Math.log10(reynolds);
  }
  if (reynolds < 1000) {
    return 120 - 20 * Math.log10(reynolds / 10);
  }
  if (reynolds < 200000) {
    return 100 - 20 * Math.log10(reynolds / 1000);
  }
  return 80;
}

export function calculateSpherePressureCoefficient(reynolds: number): number[] {
  if (reynolds <= 0) {
    throw new Error("Reynolds number must be positive.");
  }

  return Array.from({ length: 181 }, (_, angle) => {
    const theta = (angle * Math.PI) / 180;

    if (reynolds < 1) {
      return 1 - (9 / 4) * Math.sin(theta) * Math.sin(theta);
    }

    if (reynolds < 1000) {
      const baseCp = 1 - (9 / 4) * Math.sin(theta) * Math.sin(theta);
      const separationEffect = Math.exp(-Math.pow(angle - calculateSphereSeparationAngle(reynolds), 2) / 100);
      return baseCp * separationEffect;
    }

    if (angle < calculateSphereSeparationAngle(reynolds)) {
      return 1 - (9 / 4) * Math.sin(theta) * Math.sin(theta);
    }

    return -0.5;
  });
}

export function calculateSphereWakeLength(reynolds: number, diameter: number): number {
  if (reynolds <= 0) {
    throw new Error("Reynolds number must be positive.");
  }
  if (diameter <= 0) {
    throw new Error("Sphere diameter must be positive.");
  }

  if (reynolds < 1) {
    return diameter * 10;
  }

  if (reynolds < 1000) {
    return diameter * (5 + 2 * Math.log10(reynolds));
  }

  return diameter * (2 + 1 / Math.log10(reynolds));
}

export function calculateSphereBoundaryLayerThickness(reynolds: number, diameter: number): number {
  if (reynolds <= 0) {
    throw new Error("Reynolds number must be positive.");
  }
  if (diameter <= 0) {
    throw new Error("Sphere diameter must be positive.");
  }

  if (reynolds < 1) {
    return diameter * 0.5;
  }

  return diameter / Math.sqrt(reynolds);
}

export function getSphereFlowRegime(reynolds: number): string {
  if (reynolds < 1) {
    return "Stokes Flow (Creeping Flow)";
  }
  if (reynolds < 10) {
    return "Low Reynolds Number";
  }
  if (reynolds < 100) {
    return "Transitional Flow";
  }
  if (reynolds < 1000) {
    return "Subcritical Flow";
  }
  if (reynolds < 200000) {
    return "Critical Flow";
  }
  return "Supercritical Flow";
}

export function calculateSphereFlow(conditions: FlowConditions): SphereFlowResult {
  const { diameter, velocity, temperature, fluidType } = conditions;

  if (diameter <= 0) {
    throw new Error("Sphere diameter must be positive.");
  }
  if (velocity <= 0) {
    throw new Error("Flow velocity must be positive.");
  }
  if (temperature <= 0) {
    throw new Error("Temperature must be positive.");
  }

  const fluidProps = getFluidProperties(temperature, fluidType);
  const reynoldsNumber = (fluidProps.density * velocity * diameter) / fluidProps.dynamicViscosity;
  const dragCoefficient = calculateSphereDragCoefficient(reynoldsNumber);
  const frontalArea = Math.PI * Math.pow(diameter / 2, 2);
  const dragForce = 0.5 * fluidProps.density * velocity * velocity * frontalArea * dragCoefficient;

  return {
    reynoldsNumber,
    dragCoefficient,
    dragForce,
    separationAngle: calculateSphereSeparationAngle(reynoldsNumber),
    fluidDensity: fluidProps.density,
    dynamicViscosity: fluidProps.dynamicViscosity,
    kinematicViscosity: fluidProps.kinematicViscosity,
    flowRegime: getSphereFlowRegime(reynoldsNumber),
    pressureCoefficient: calculateSpherePressureCoefficient(reynoldsNumber),
    wakeLength: calculateSphereWakeLength(reynoldsNumber, diameter),
    boundaryLayerThickness: calculateSphereBoundaryLayerThickness(reynoldsNumber, diameter),
  };
}

export function generateDragCoefficientTable(): Array<{ reynolds: number; dragCoefficient: number }> {
  const reynoldsRange: number[] = [];

  for (let reynolds = 0.1; reynolds <= 10; reynolds += 0.1) {
    reynoldsRange.push(reynolds);
  }
  for (let reynolds = 20; reynolds <= 1000; reynolds += 10) {
    reynoldsRange.push(reynolds);
  }
  for (let reynolds = 1100; reynolds <= 1000000; reynolds *= 1.1) {
    reynoldsRange.push(reynolds);
  }

  return reynoldsRange.map((reynolds) => ({
    reynolds,
    dragCoefficient: calculateSphereDragCoefficient(reynolds),
  }));
}

export function getCriticalReynoldsNumber(): number {
  return 200000;
}

const fluidTypeSchema = z.enum(["air", "water", "custom"]);

export const sphereFlowCalculatorTools: ToolManifest = {
  toolKey: "sphere-flow",
  tags: ["aerodynamics", "fluid-mechanics", "sphere", "drag"],
  operations: [
    {
      operation: "calculateSphereFlow",
      description:
        "Compute Reynolds number, drag coefficient, drag force, and wake estimates for flow around a sphere.",
      inputSchema: z.object({
        diameter: z.number().positive(),
        velocity: z.number().positive(),
        temperature: z.number().positive(),
        fluidType: fluidTypeSchema,
      }),
      execute: (input) => calculateSphereFlow(input),
    },
    {
      operation: "calculateSphereDragCoefficient",
      description: "Compute empirical drag coefficient for a smooth sphere from Reynolds number.",
      inputSchema: z.object({ reynolds: z.number().positive() }),
      execute: (input) => ({ dragCoefficient: calculateSphereDragCoefficient(input.reynolds) }),
    },
    {
      operation: "generateDragCoefficientTable",
      description: "Generate a smooth-sphere drag coefficient table over Reynolds number.",
      inputSchema: z.object({}).strict(),
      execute: () => ({ points: generateDragCoefficientTable() }),
    },
  ],
};
