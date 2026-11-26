import { z } from "zod";
import { calculateIsaFromAltitude, R } from "./isa-atmosphere";
import type { ToolManifest } from "../types";

// Constants
const GAMMA = 1.4; // Ratio of specific heats for air

export interface MachCalculatorResult {
  machNumber: number; // Mach number (dimensionless)
  speedOfSound: number; // Local speed of sound (m/s)
  airspeed: number; // True airspeed (m/s)
  temperature: number; // Local air temperature (K)
  temperatureC: number; // Local air temperature (°C)
  temperatureF: number; // Local air temperature (°F)
  isSubsonic: boolean; // True if M < 1
  isSupersonic: boolean; // True if M > 1
  isHypersonic: boolean; // True if M > 5
  regimeDescription: string; // Text description of flight regime
}

/**
 * International Standard Atmosphere (ISA) temperature at a given altitude
 * @param altitudeM Altitude in meters
 * @returns Temperature in Kelvin
 */
export function calculateTemperature(altitudeM: number): number {
  return calculateIsaFromAltitude(altitudeM).temperature;
}

/**
 * Calculate the speed of sound using the ideal gas equation
 * @param temperatureK Temperature in Kelvin
 * @returns Speed of sound in m/s
 */
export function calculateSpeedOfSound(temperatureK: number): number {
  if (!Number.isFinite(temperatureK) || temperatureK <= 0) {
    throw new Error("Temperature must be positive to calculate speed of sound.");
  }

  return Math.sqrt(GAMMA * R * temperatureK);
}

/**
 * Calculate the Mach number from airspeed and altitude
 * @param airspeedMS Airspeed in meters per second
 * @param altitudeM Altitude in meters
 * @returns Mach calculator result object
 * @throws Error if parameters are invalid
 */
export function calculateMachNumber(airspeedMS: number, altitudeM: number): MachCalculatorResult {
  if (!Number.isFinite(airspeedMS) || airspeedMS < 0) {
    throw new Error("Airspeed must be finite and non-negative.");
  }

  if (!Number.isFinite(altitudeM)) {
    throw new Error("Altitude must be finite.");
  }

  // Calculate local temperature
  const atmosphere = calculateIsaFromAltitude(altitudeM);
  const temperature = atmosphere.temperature;
  const temperatureC = temperature - 273.15;
  const temperatureF = (temperatureC * 9) / 5 + 32;

  // Calculate speed of sound
  // 1976 lower-atmosphere sound-speed convention, including M correction at 80–86 km.
  const speedOfSound = Math.sqrt(GAMMA * atmosphere.specificGasConstant * temperature);

  // Calculate Mach number
  const machNumber = airspeedMS / speedOfSound;

  // Determine flight regime
  const isSubsonic = machNumber < 1;
  const isSupersonic = machNumber >= 1;
  const isHypersonic = machNumber >= 5;

  let regimeDescription = "";
  if (machNumber < 0.8) {
    regimeDescription = "Subsonic";
  } else if (machNumber < 1.0) {
    regimeDescription = "Transonic";
  } else if (machNumber < 3.0) {
    regimeDescription = "Supersonic";
  } else if (machNumber < 5.0) {
    regimeDescription = "High Supersonic";
  } else if (machNumber < 10.0) {
    regimeDescription = "Hypersonic";
  } else {
    regimeDescription = "High Hypersonic";
  }

  return {
    machNumber,
    speedOfSound,
    airspeed: airspeedMS,
    temperature,
    temperatureC,
    temperatureF,
    isSubsonic,
    isSupersonic,
    isHypersonic,
    regimeDescription,
  };
}

/**
 * Calculate airspeed from Mach number and altitude
 * @param machNumber The Mach number (dimensionless)
 * @param altitudeM Altitude in meters
 * @returns Mach calculator result object
 * @throws Error if parameters are invalid
 */
export function calculateAirspeed(machNumber: number, altitudeM: number): MachCalculatorResult {
  if (!Number.isFinite(machNumber) || machNumber < 0) {
    throw new Error("Mach number must be finite and non-negative.");
  }

  if (!Number.isFinite(altitudeM)) {
    throw new Error("Altitude must be finite.");
  }

  // Calculate local temperature
  const atmosphere = calculateIsaFromAltitude(altitudeM);
  const temperature = atmosphere.temperature;
  const temperatureC = temperature - 273.15;
  const temperatureF = (temperatureC * 9) / 5 + 32;

  // Calculate speed of sound
  // 1976 lower-atmosphere sound-speed convention, including M correction at 80–86 km.
  const speedOfSound = Math.sqrt(GAMMA * atmosphere.specificGasConstant * temperature);

  // Calculate true airspeed
  const airspeedMS = machNumber * speedOfSound;

  // Determine flight regime
  const isSubsonic = machNumber < 1;
  const isSupersonic = machNumber >= 1;
  const isHypersonic = machNumber >= 5;

  let regimeDescription = "";
  if (machNumber < 0.8) {
    regimeDescription = "Subsonic";
  } else if (machNumber < 1.0) {
    regimeDescription = "Transonic";
  } else if (machNumber < 3.0) {
    regimeDescription = "Supersonic";
  } else if (machNumber < 5.0) {
    regimeDescription = "High Supersonic";
  } else if (machNumber < 10.0) {
    regimeDescription = "Hypersonic";
  } else {
    regimeDescription = "High Hypersonic";
  }

  return {
    machNumber,
    speedOfSound,
    airspeed: airspeedMS,
    temperature,
    temperatureC,
    temperatureF,
    isSubsonic,
    isSupersonic,
    isHypersonic,
    regimeDescription,
  };
}

// ---------------------------------------------------------------------------
// Tool Definition
// ---------------------------------------------------------------------------

export const machCalculatorTools: ToolManifest = {
  toolKey: "mach-number",
  tags: ["mach", "airspeed", "speed-of-sound", "atmosphere"],
  operations: [
    {
      operation: "calculateMachNumber",
      description:
        "Compute Mach number from airspeed and geometric altitude (0–86 km lower reference only; ideal diatomic gamma 1.4).",
      inputSchema: z.object({ airspeedMS: z.number().min(0), altitudeM: z.number().min(0).max(86000) }),
      execute: (input) => calculateMachNumber(input.airspeedMS, input.altitudeM),
    },
    {
      operation: "calculateAirspeed",
      description:
        "Compute airspeed from Mach number and geometric altitude (0–86 km lower reference only; ideal diatomic gamma 1.4).",
      inputSchema: z.object({ machNumber: z.number().min(0), altitudeM: z.number().min(0).max(86000) }),
      execute: (input) => calculateAirspeed(input.machNumber, input.altitudeM),
    },
  ],
};
