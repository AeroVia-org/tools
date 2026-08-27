import { z } from "zod";
import type { ToolManifest } from "../types";

// Constants
export const g0 = 9.80665; // Standard gravity (m/s²)

export interface TWRResult {
  twr: number; // Thrust-to-weight ratio (dimensionless)
  thrust: number; // Thrust in Newtons
  weight: number; // Weight in Newtons
  mass: number; // Mass in kg
  thrustPerMass: number; // Thrust per unit mass (N/kg)
  isCapableOfVerticalFlight: boolean; // True if TWR > 1
  flightCapability: string; // Description of flight capability
  flightCapabilityClass: "very-low" | "low" | "moderate" | "good" | "high" | "very-high";
}

function classifyFlightCapability(twr: number): Pick<TWRResult, "flightCapability" | "flightCapabilityClass"> {
  if (twr < 0.5) {
    return {
      flightCapability: "Very low thrust - suitable for horizontal flight only",
      flightCapabilityClass: "very-low",
    };
  }

  if (twr < 1.0) {
    return {
      flightCapability: "Low thrust - horizontal flight, gliding capability",
      flightCapabilityClass: "low",
    };
  }

  if (twr < 1.5) {
    return {
      flightCapability: "Moderate thrust - capable of vertical takeoff",
      flightCapabilityClass: "moderate",
    };
  }

  if (twr < 2.0) {
    return {
      flightCapability: "Good thrust - excellent vertical performance",
      flightCapabilityClass: "good",
    };
  }

  if (twr < 3.0) {
    return {
      flightCapability: "High thrust - rocket-like performance",
      flightCapabilityClass: "high",
    };
  }

  return {
    flightCapability: "Very high thrust - ballistic flight capability",
    flightCapabilityClass: "very-high",
  };
}

function buildTWRResult(twr: number, thrustN: number, massKg: number): TWRResult {
  const weight = massKg * g0;

  return {
    twr,
    thrust: thrustN,
    weight,
    mass: massKg,
    thrustPerMass: thrustN / massKg,
    isCapableOfVerticalFlight: twr > 1,
    ...classifyFlightCapability(twr),
  };
}

/**
 * Calculates the Thrust-to-Weight Ratio (TWR) and related values.
 * @param thrustN Thrust in Newtons
 * @param massKg Mass in kilograms
 * @returns TWR result object
 * @throws Error if parameters are invalid
 */
export function calculateTWR(thrustN: number, massKg: number): TWRResult {
  if (!Number.isFinite(thrustN) || thrustN <= 0) {
    throw new Error("Thrust must be a positive finite number.");
  }
  if (!Number.isFinite(massKg) || massKg <= 0) {
    throw new Error("Mass must be a positive finite number.");
  }

  return buildTWRResult(thrustN / (massKg * g0), thrustN, massKg);
}

/**
 * Calculates the required thrust for a given TWR and mass.
 * @param twr Desired thrust-to-weight ratio
 * @param massKg Mass in kilograms
 * @returns TWR result object
 * @throws Error if parameters are invalid
 */
export function calculateRequiredThrust(twr: number, massKg: number): TWRResult {
  if (!Number.isFinite(twr) || twr <= 0) {
    throw new Error("TWR must be a positive finite number.");
  }
  if (!Number.isFinite(massKg) || massKg <= 0) {
    throw new Error("Mass must be a positive finite number.");
  }

  return buildTWRResult(twr, twr * massKg * g0, massKg);
}

/**
 * Calculates the maximum mass for a given thrust and TWR.
 * @param thrustN Thrust in Newtons
 * @param twr Desired thrust-to-weight ratio
 * @returns TWR result object
 * @throws Error if parameters are invalid
 */
export function calculateMaximumMass(thrustN: number, twr: number): TWRResult {
  if (!Number.isFinite(thrustN) || thrustN <= 0) {
    throw new Error("Thrust must be a positive finite number.");
  }
  if (!Number.isFinite(twr) || twr <= 0) {
    throw new Error("TWR must be a positive finite number.");
  }

  return buildTWRResult(twr, thrustN, thrustN / twr / g0);
}

// ---------------------------------------------------------------------------
// Tool Definition
// ---------------------------------------------------------------------------

export const twrCalculatorTools: ToolManifest = {
  toolKey: "thrust-to-weight-ratio",
  tags: ["propulsion", "thrust", "weight", "twr"],
  operations: [
    {
      operation: "calculateTWR",
      description: "Compute thrust-to-weight ratio from thrust and mass.",
      inputSchema: z.object({ thrustN: z.number().positive(), massKg: z.number().positive() }),
      execute: (input) => calculateTWR(input.thrustN, input.massKg),
    },
    {
      operation: "calculateRequiredThrust",
      description: "Compute required thrust from target TWR and mass.",
      inputSchema: z.object({ twr: z.number().positive(), massKg: z.number().positive() }),
      execute: (input) => calculateRequiredThrust(input.twr, input.massKg),
    },
    {
      operation: "calculateMaximumMass",
      description: "Compute maximum supported mass from thrust and TWR.",
      inputSchema: z.object({ thrustN: z.number().positive(), twr: z.number().positive() }),
      execute: (input) => calculateMaximumMass(input.thrustN, input.twr),
    },
  ],
};
