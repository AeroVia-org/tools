import { z } from "zod";
import type { ToolManifest } from "../types";
import { USSA1976_LOG_BULK } from "./ussa1976-data";

// Historical constants belong to the 1976 reference, not current SI values.
export const T0 = 288.15;
export const P0 = 101325;
export const UNIVERSAL_GAS_CONSTANT = 8314.32; // J/(kmol K)
export const SEA_LEVEL_MOLAR_MASS = 28.9644; // kg/kmol
export const R = UNIVERSAL_GAS_CONSTANT / SEA_LEVEL_MOLAR_MASS;
export const g0 = 9.80665;
export const EARTH_RADIUS = 6356766; // m, reference effective radius
export type AtmosphereModel = "isa" | "ussa1976";
export const ATMOSPHERE_MODELS = {
  isa: { label: "ISA lower atmosphere", maxAltitude: 86000 },
  ussa1976: { label: "U.S. Standard Atmosphere 1976", maxAltitude: 1000000 },
} as const;

export interface AtmosphericLayer {
  name: string;
  baseAltitude: number; // GEOPOTENTIAL meters
  lapsRate: number; // K/m; positive means molecular-scale temperature decreases
  baseTemperature: number; // molecular-scale K
  basePressure: number; // Pa, recursively calculated
  baseDensity: number; // kg/m^3
}

export function geometricToGeopotential(z: number): number {
  return (EARTH_RADIUS * z) / (EARTH_RADIUS + z);
}
export function geopotentialToGeometric(h: number): number {
  return (EARTH_RADIUS * h) / (EARTH_RADIUS - h);
}

const layerDefinitions = [
  ["Troposphere", 0, 0.0065],
  ["Tropopause", 11000, 0],
  ["Stratosphere I", 20000, -0.001],
  ["Stratosphere II", 32000, -0.0028],
  ["Stratopause", 47000, 0],
  ["Mesosphere I", 51000, 0.0028],
  ["Mesosphere II", 71000, 0.002],
] as const;

function layerPressure(layer: AtmosphericLayer, h: number): number {
  const delta = h - layer.baseAltitude;
  if (layer.lapsRate === 0) {
    return layer.basePressure * Math.exp((-g0 * delta) / (R * layer.baseTemperature));
  }
  const temperatureRatio = 1 - (layer.lapsRate * delta) / layer.baseTemperature;
  return layer.basePressure * Math.pow(temperatureRatio, g0 / (R * layer.lapsRate));
}

export const ISA_LAYERS: AtmosphericLayer[] = [];
for (const [name, baseAltitude, lapsRate] of layerDefinitions) {
  const previous = ISA_LAYERS.at(-1);
  const baseTemperature = previous
    ? previous.baseTemperature - previous.lapsRate * (baseAltitude - previous.baseAltitude)
    : T0;
  const basePressure = previous ? layerPressure(previous, baseAltitude) : P0;
  ISA_LAYERS.push({
    name,
    baseAltitude,
    lapsRate,
    baseTemperature,
    basePressure,
    baseDensity: basePressure / (R * baseTemperature),
  });
}

// Deprecated: retain exported troposphere constants for released consumers.
export const a = -0.0065;
export const H_TROPOPAUSE = 11000; // geopotential m
export const T_TROPOPAUSE = 216.65;
export const P_TROPOPAUSE = ISA_LAYERS[1].basePressure;

const MOLAR_MASS_RATIOS = [
  1, 0.999996, 0.999989, 0.999971, 0.999941, 0.999909, 0.99987, 0.999829, 0.999786, 0.999741, 0.999694, 0.999641,
  0.999579,
];
export interface TemperatureAltitudeSolution {
  minAltitude: number; // geometric m
  maxAltitude: number; // same as min for a unique point
}
export interface IsaResult {
  altitude: number; // geometric m, for EVERY operation
  geopotentialAltitude: number; // m
  altitudeType: "geometric";
  model: AtmosphereModel;
  modelLabel: string;
  temperature: number; // kinetic K
  molecularScaleTemperature: number; // T * M0 / M, K
  pressure: number; // Pa
  density: number; // kg/m^3
  molarMass: number; // kg/kmol
  specificGasConstant: number; // J/(kg K)
  layer: string;
  speedOfSound: null; // deliberately unavailable; rarefied/composition-dependent aloft
  dynamicViscosity: null;
  temperatureAltitudeSolutions?: TemperatureAltitudeSolution[];
  inverseSelection?: "lowest-altitude";
}

function validateModel(model: AtmosphereModel): void {
  if (model !== "isa" && model !== "ussa1976") throw new Error("Unknown atmosphere model.");
}
function lowerAtmosphere(
  z: number,
): Pick<IsaResult, "temperature" | "pressure" | "density" | "molarMass" | "molecularScaleTemperature" | "layer"> {
  const h = geometricToGeopotential(z);
  // Absorb floating-point roundoff in the geometric/geopotential conversion.
  const layer = ISA_LAYERS.findLast((l) => h >= l.baseAltitude - 1e-8) ?? ISA_LAYERS[0];
  const molecularScaleTemperature = layer.baseTemperature - layer.lapsRate * (h - layer.baseAltitude);
  const index = Math.min(11, Math.max(0, Math.floor((z - 80000) / 500)));
  const fraction = Math.min(1, Math.max(0, (z - 80000) / 500 - index));
  const ratio =
    z < 80000 ? 1 : MOLAR_MASS_RATIOS[index] + fraction * (MOLAR_MASS_RATIOS[index + 1] - MOLAR_MASS_RATIOS[index]);
  const pressure = layerPressure(layer, h);
  return {
    temperature: molecularScaleTemperature * ratio,
    molecularScaleTemperature,
    pressure,
    density: pressure / (R * molecularScaleTemperature),
    molarMass: SEA_LEVEL_MOLAR_MASS * ratio,
    layer: layer.name,
  };
}

export function upperAtmosphereTemperature(z: number): number {
  if (z <= 91000) return 186.8673;
  if (z < 110000) return 263.1905 - 76.3232 * Math.sqrt(1 - ((z - 91000) / 19942.9) ** 2);
  if (z <= 120000) return 240 + 0.012 * (z - 110000);
  return 1000 - 640 * Math.exp((-1.875e-5 * (z - 120000) * (EARTH_RADIUS + 120000)) / (EARTH_RADIUS + z));
}

// Normalize the rounded upper boundary constants to the exact lower endpoint.
// Corrections are < 0.0011%; all validation tolerances include this error.
const LOWER_JOIN = lowerAtmosphere(86000);
const PRESSURE_JOIN_LOG = Math.log(LOWER_JOIN.pressure) - USSA1976_LOG_BULK[0][1];
const DENSITY_JOIN_LOG = Math.log(LOWER_JOIN.density) - USSA1976_LOG_BULK[0][2];

function upperLayerName(altitude: number): string {
  if (altitude < 91000) return "Mesopause";
  if (altitude < 110000) return "Lower thermosphere";
  if (altitude < 500000) return "Thermosphere";
  return "Exosphere reference";
}

function upperAtmosphere(z: number): ReturnType<typeof lowerAtmosphere> {
  // Continuous bulk interpolation also resolves the negligible trace-H onset
  // in the final cell below 150 km. Species profiles are generated offline.
  let lo = 0;
  let hi = USSA1976_LOG_BULK.length - 1;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (USSA1976_LOG_BULK[mid][0] <= z) lo = mid;
    else hi = mid;
  }
  const left = USSA1976_LOG_BULK[lo];
  const right = USSA1976_LOG_BULK[hi];
  const fraction = (z - left[0]) / (right[0] - left[0]);
  const pressure = Math.exp(left[1] + fraction * (right[1] - left[1]) + PRESSURE_JOIN_LOG);
  const density = Math.exp(left[2] + fraction * (right[2] - left[2]) + DENSITY_JOIN_LOG);
  const temperature = upperAtmosphereTemperature(z);
  const molarMass = (UNIVERSAL_GAS_CONSTANT * temperature * density) / pressure;
  return {
    temperature,
    molarMass,
    pressure,
    density,
    molecularScaleTemperature: (temperature * SEA_LEVEL_MOLAR_MASS) / molarMass,
    layer: upperLayerName(z),
  };
}

/** Geometric meters. Default stays bounded at 86 km for Mach and aircraft consumers. */
export function calculateIsaFromAltitude(altitudeMeters: number, model: AtmosphereModel = "isa"): IsaResult {
  validateModel(model);
  if (!Number.isFinite(altitudeMeters)) throw new Error("Altitude must be finite.");
  if (altitudeMeters < 0) throw new Error("Altitude cannot be negative.");
  const { label, maxAltitude } = ATMOSPHERE_MODELS[model];
  if (altitudeMeters > maxAltitude)
    throw new Error(`Calculations are valid up to ${maxAltitude.toLocaleString("en-US")} meters for ${label}.`);
  const state =
    model === "ussa1976" && altitudeMeters > 86000 ? upperAtmosphere(altitudeMeters) : lowerAtmosphere(altitudeMeters);
  return {
    altitude: altitudeMeters,
    geopotentialAltitude: geometricToGeopotential(altitudeMeters),
    altitudeType: "geometric",
    model,
    modelLabel: label,
    ...state,
    specificGasConstant: UNIVERSAL_GAS_CONSTANT / state.molarMass,
    speedOfSound: null,
    dynamicViscosity: null,
  };
}

/** Uses the same forward model; pressures outside its altitude range are rejected. */
export function calculateIsaFromPressure(pressurePa: number, model: AtmosphereModel = "isa"): IsaResult {
  validateModel(model);
  if (!Number.isFinite(pressurePa)) throw new Error("Pressure must be finite.");
  if (pressurePa <= 0) throw new Error("Pressure must be positive.");
  const max = ATMOSPHERE_MODELS[model].maxAltitude;
  const minimum = calculateIsaFromAltitude(max, model).pressure;
  if (pressurePa > P0 || pressurePa < minimum)
    throw new Error(
      `Pressure must be between ${minimum.toPrecision(8)} and ${P0} Pa for ${ATMOSPHERE_MODELS[model].label}.`,
    );
  if (pressurePa === minimum) return calculateIsaFromAltitude(max, model);
  if (pressurePa === P0) return calculateIsaFromAltitude(0, model);
  let lo = 0;
  let hi: number = max;
  const logPressure = Math.log(pressurePa);
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (Math.log(calculateIsaFromAltitude(mid, model).pressure) > logPressure) lo = mid;
    else hi = mid;
  }
  return calculateIsaFromAltitude((lo + hi) / 2, model);
}

/** Finds every matching altitude and constant-temperature interval. */
export function findTemperatureAltitudes(
  temperatureK: number,
  model: AtmosphereModel = "isa",
): TemperatureAltitudeSolution[] {
  validateModel(model);
  if (!Number.isFinite(temperatureK) || temperatureK <= 0)
    throw new Error("Temperature must be finite and positive (in Kelvin).");
  const boundaries = [...ISA_LAYERS.map((l) => geopotentialToGeometric(l.baseAltitude)), 80000, 86000];
  if (model === "ussa1976") boundaries.push(91000, 110000, 120000, 1000000);
  const sorted = [...new Set(boundaries)].sort((a, b) => a - b);
  const solutions: TemperatureAltitudeSolution[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const start = sorted[i];
    const end = sorted[i + 1];
    const tStart = calculateIsaFromAltitude(start, model).temperature;
    const tEnd = calculateIsaFromAltitude(end, model).temperature;
    // The rounded minimum differs by ~0.000096 K at 86/91 km.
    if (Math.abs(tEnd - tStart) < 1e-4) {
      if (Math.abs(temperatureK - tStart) < 1e-4) {
        solutions.push({ minAltitude: start, maxAltitude: end });
      }
      continue;
    }
    if (temperatureK < Math.min(tStart, tEnd) || temperatureK > Math.max(tStart, tEnd)) continue;

    // Each interval is monotonic, so bisect toward the requested temperature.
    let lo = start;
    let hi = end;
    const increasing = tEnd > tStart;
    for (let j = 0; j < 55; j++) {
      const mid = (lo + hi) / 2;
      const temperature = calculateIsaFromAltitude(mid, model).temperature;
      let moveRight = temperature < temperatureK;
      if (!increasing) moveRight = temperature > temperatureK;
      if (moveRight) lo = mid;
      else hi = mid;
    }
    const altitude = (lo + hi) / 2;
    // Rounded coefficients leave small jumps at formula boundaries.
    // Crossing a jump does not guarantee a matching temperature.
    const actualTemperature = calculateIsaFromAltitude(altitude, model).temperature;
    if (Math.abs(actualTemperature - temperatureK) > 1e-7) continue;
    solutions.push({ minAltitude: altitude, maxAltitude: altitude });
  }
  // Merge shared endpoints and intervals from adjacent layers.
  const merged: TemperatureAltitudeSolution[] = [];
  for (const solution of solutions) {
    const previous = merged.at(-1);
    if (previous && Math.abs(previous.maxAltitude - solution.minAltitude) < 1e-5)
      previous.maxAltitude = solution.maxAltitude;
    else merged.push(solution);
  }
  if (!merged.length) throw new Error("Temperature is outside the selected model's profile.");
  return merged;
}

/** Calculates properties at the lowest match and includes all matching altitudes. */
export function calculateIsaFromTemperature(temperatureK: number, model: AtmosphereModel = "isa"): IsaResult {
  const solutions = findTemperatureAltitudes(temperatureK, model);
  return {
    ...calculateIsaFromAltitude(solutions[0].minAltitude, model),
    temperatureAltitudeSolutions: solutions,
    inverseSelection: "lowest-altitude",
  };
}

const modelSchema = z
  .enum(["isa", "ussa1976"])
  .optional()
  .describe("Fixed reference profile: isa (default), 0–86 km; ussa1976, 0–1000 km. Altitudes are geometric meters.");
export const isaCalculatorTools: ToolManifest = {
  toolKey: "isa-atmosphere",
  tags: ["atmosphere", "isa", "ussa1976", "pressure", "temperature", "density"],
  operations: [
    {
      operation: "calculateIsaFromAltitude",
      description:
        "Calculate temperature, pressure and density from altitude in meters. Sound speed and viscosity are unavailable.",
      inputSchema: z.object({ altitudeMeters: z.number().min(0).max(1000000), model: modelSchema }),
      execute: (input) => calculateIsaFromAltitude(input.altitudeMeters, input.model),
    },
    {
      operation: "calculateIsaFromPressure",
      description:
        "Calculate altitude and atmospheric properties from pressure in pascals. Rejects pressures outside the selected profile.",
      inputSchema: z.object({ pressurePa: z.number().positive().max(P0), model: modelSchema }),
      execute: (input) => calculateIsaFromPressure(input.pressurePa, input.model),
    },
    {
      operation: "calculateIsaFromTemperature",
      description:
        "Calculate atmospheric properties from temperature in kelvin. Returns all matching altitudes and intervals; properties use the lowest match.",
      inputSchema: z.object({ temperatureK: z.number().positive().max(1000), model: modelSchema }),
      execute: (input) => calculateIsaFromTemperature(input.temperatureK, input.model),
    },
  ],
};
