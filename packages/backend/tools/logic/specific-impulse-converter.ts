import { z } from "zod";
import type { ToolManifest } from "../types";

// Constants
export const G0 = 9.80665; // Standard gravity (m/s²)

export interface SpecificImpulseResult {
  // Input values
  inputValue: number;
  inputUnit: SpecificImpulseUnit;

  // Converted values
  seconds: number;
  metersPerSecond: number;
  feetPerSecond: number;
  kilometersPerSecond: number;

  // Additional calculations
  effectiveExhaustVelocity: number; // m/s
  thrustPerMassFlow: number; // N/(kg/s)

  // Performance indicators
  performanceCategory: string;
  performanceClass: "low" | "moderate" | "good" | "high" | "very-high" | "exceptional";
  typicalApplications: string[];
}

export type SpecificImpulseUnit = "seconds" | "m/s" | "ft/s" | "km/s";
type PerformanceClass = SpecificImpulseResult["performanceClass"];

/**
 * Converts specific impulse between different units and provides additional calculations.
 * @param value The input value
 * @param unit The input unit
 * @returns SpecificImpulseResult object with all conversions and calculations
 * @throws Error if parameters are invalid
 */
export function convertSpecificImpulse(value: number, unit: SpecificImpulseUnit): SpecificImpulseResult {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error("Specific impulse must be a positive finite number.");
  }

  // Convert input to seconds first
  let seconds: number;
  switch (unit) {
    case "seconds":
      seconds = value;
      break;
    case "m/s":
      seconds = value / G0;
      break;
    case "ft/s":
      seconds = value / (G0 * 3.28084); // Convert ft/s to m/s, then to seconds
      break;
    case "km/s":
      seconds = (value * 1000) / G0; // Convert km/s to m/s, then to seconds
      break;
    default:
      throw new Error("Invalid unit specified.");
  }

  // Calculate all other units
  const metersPerSecond = seconds * G0;
  const feetPerSecond = metersPerSecond * 3.28084;
  const kilometersPerSecond = metersPerSecond / 1000;

  // Additional calculations
  const effectiveExhaustVelocity = metersPerSecond; // Same as m/s
  const thrustPerMassFlow = metersPerSecond; // N/(kg/s) = m/s for specific impulse

  // Determine performance category
  const { performanceCategory, performanceClass, typicalApplications } = getPerformanceCategory(seconds);

  return {
    inputValue: value,
    inputUnit: unit,
    seconds,
    metersPerSecond,
    feetPerSecond,
    kilometersPerSecond,
    effectiveExhaustVelocity,
    thrustPerMassFlow,
    performanceCategory,
    performanceClass,
    typicalApplications,
  };
}

/**
 * Determines the performance category based on specific impulse in seconds.
 * @param seconds Specific impulse in seconds
 * @returns Object with category, classification, and typical applications
 */
function getPerformanceCategory(seconds: number): {
  performanceCategory: string;
  performanceClass: PerformanceClass;
  typicalApplications: string[];
} {
  if (seconds < 200) {
    return {
      performanceCategory: "Low Performance",
      performanceClass: "low",
      typicalApplications: ["Cold gas thrusters", "Some monopropellants"],
    };
  }

  if (seconds < 300) {
    return {
      performanceCategory: "Moderate Performance",
      performanceClass: "moderate",
      typicalApplications: ["Hydrazine monopropellant", "Some bipropellants"],
    };
  }

  if (seconds < 400) {
    return {
      performanceCategory: "Good Performance",
      performanceClass: "good",
      typicalApplications: ["LOX/RP-1", "LOX/LH2", "Most bipropellants"],
    };
  }

  if (seconds < 500) {
    return {
      performanceCategory: "High Performance",
      performanceClass: "high",
      typicalApplications: ["LOX/LH2 (optimized)", "Advanced bipropellants"],
    };
  }

  if (seconds < 1000) {
    return {
      performanceCategory: "Very High Performance",
      performanceClass: "very-high",
      typicalApplications: ["Electric propulsion", "Ion engines", "Hall thrusters"],
    };
  }

  return {
    performanceCategory: "Exceptional Performance",
    performanceClass: "exceptional",
    typicalApplications: ["Advanced electric propulsion", "Nuclear thermal", "Fusion concepts"],
  };
}

/**
 * Gets common specific impulse values for reference.
 * @returns Array of common values with their units and applications
 */
export function getCommonSpecificImpulseValues(): Array<{
  value: number;
  unit: SpecificImpulseUnit;
  application: string;
  description: string;
}> {
  return [
    {
      value: 150,
      unit: "seconds",
      application: "Cold Gas Thruster",
      description: "Nitrogen or helium cold gas propulsion",
    },
    {
      value: 230,
      unit: "seconds",
      application: "Hydrazine Monopropellant",
      description: "Common satellite propulsion system",
    },
    {
      value: 350,
      unit: "seconds",
      application: "LOX/RP-1",
      description: "Liquid oxygen and kerosene rocket fuel",
    },
    {
      value: 450,
      unit: "seconds",
      application: "LOX/LH2",
      description: "Liquid oxygen and liquid hydrogen",
    },
    {
      value: 3000,
      unit: "seconds",
      application: "Ion Engine",
      description: "Xenon ion propulsion system",
    },
    {
      value: 1500,
      unit: "seconds",
      application: "Hall Thruster",
      description: "Electric propulsion for satellites",
    },
  ];
}

// ---------------------------------------------------------------------------
// Tool Definition
// ---------------------------------------------------------------------------

export const specificImpulseConverterTools: ToolManifest = {
  toolKey: "specific-impulse-converter",
  tags: ["propulsion", "isp", "exhaust-velocity", "units"],
  operations: [
    {
      operation: "convertSpecificImpulse",
      description: "Convert specific impulse between seconds and velocity units.",
      inputSchema: z.object({
        value: z.number().positive(),
        unit: z.enum(["seconds", "m/s", "ft/s", "km/s"]),
      }),
      execute: (input) => convertSpecificImpulse(input.value, input.unit),
    },
    {
      operation: "getCommonSpecificImpulseValues",
      description: "List common specific impulse reference values.",
      inputSchema: z.object({}).strict(),
      execute: () => ({ values: getCommonSpecificImpulseValues() }),
    },
  ],
};
