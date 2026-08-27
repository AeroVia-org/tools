import { z } from "zod";
import type { ToolManifest } from "../types";

// Base units for each category
const baseUnits = {
  Length: "m",
  Mass: "kg",
  Time: "s",
  Temperature: "K",
  Velocity: "m/s",
  Acceleration: "m/s2",
  Pressure: "Pa",
  Force: "N",
  Energy: "J",
  Power: "W",
  Area: "m2",
  Volume: "m3",
  Angle: "rad",
  Density: "kg/m3",
  "Mass Flow": "kg/s",
};

// Conversion factors relative to the base unit
const factors: Record<string, Record<string, number>> = {
  Length: {
    m: 1,
    km: 1000,
    cm: 0.01,
    mm: 0.001,
    mi: 1609.344,
    yd: 0.9144,
    ft: 0.3048,
    in: 0.0254,
    nmi: 1852, // Nautical mile
  },
  Mass: {
    kg: 1,
    g: 0.001,
    mg: 0.000001,
    tonne: 1000,
    lb: 0.45359237,
    oz: 0.028349523125,
    slug: 14.59390294,
  },
  Time: {
    s: 1,
    min: 60,
    h: 3600,
    day: 86400,
  },
  Temperature: {
    // Temperature requires special handling (offset)
    // Factors here represent the scale factor, offset handled in convertUnit
    K: 1,
    C: 1,
    F: 5 / 9,
    R: 5 / 9,
  },
  Velocity: {
    "m/s": 1,
    "km/h": 1 / 3.6,
    mph: 0.44704,
    kn: 0.514444, // knots
    "ft/s": 0.3048,
  },
  Acceleration: {
    "m/s2": 1,
    "ft/s2": 0.3048,
    g0: 9.80665,
  },
  Pressure: {
    Pa: 1,
    hPa: 100,
    kPa: 1000,
    MPa: 1000000,
    bar: 100000,
    mbar: 100,
    psi: 6894.757293168,
    ksi: 6894757.293168,
    psf: 47.88025898,
    atm: 101325,
    inHg: 3386.38815789,
    mmHg: 133.322387415,
  },
  Force: {
    N: 1,
    kN: 1000,
    MN: 1000000,
    lbf: 4.44822, // Pound-force
    kip: 4448.2216152605,
    kgf: 9.80665,
  },
  Energy: {
    J: 1,
    kJ: 1000,
    MJ: 1000000,
    Wh: 3600,
    kWh: 3600000,
    cal: 4.184,
    BTU: 1055.05585262,
    "ft-lbf": 1.3558179483314,
  },
  Power: {
    W: 1,
    kW: 1000,
    MW: 1000000,
    hp: 745.69987158227,
    "ft-lbf/s": 1.3558179483314,
  },
  Area: {
    m2: 1,
    km2: 1000000,
    cm2: 0.0001,
    mm2: 0.000001,
    ha: 10000, // hectare
    acre: 4046.8564224,
    ft2: 0.09290304,
    in2: 0.00064516,
  },
  Volume: {
    m3: 1,
    L: 0.001,
    mL: 0.000001,
    cm3: 0.000001,
    gal: 0.003785411784, // US gallon
    qt: 0.000946352946, // US quart
    ft3: 0.028316846592,
    in3: 0.0000163871,
  },
  Angle: {
    rad: 1,
    deg: Math.PI / 180,
    rev: Math.PI * 2,
    arcmin: Math.PI / 10800,
    arcsec: Math.PI / 648000,
  },
  Density: {
    "kg/m3": 1,
    "g/cm3": 1000,
    "lb/ft3": 16.01846337396,
    "slug/ft3": 515.3788183932,
  },
  "Mass Flow": {
    "kg/s": 1,
    "kg/min": 1 / 60,
    "lb/s": 0.45359237,
    "lb/min": 0.45359237 / 60,
  },
};

// Type definition for categories based on the keys of baseUnits
export type UnitCategory = keyof typeof baseUnits;

// Function to get available units for a category
export function getUnitsForCategory(category: UnitCategory): string[] {
  if (!factors[category]) {
    throw new Error(`Unknown category: ${category}`);
  }
  return Object.keys(factors[category]);
}

// All categories and their units
export const allCategories: Record<UnitCategory, string[]> = Object.keys(baseUnits).reduce(
  (acc, category) => {
    acc[category as UnitCategory] = getUnitsForCategory(category as UnitCategory);
    return acc;
  },
  {} as Record<UnitCategory, string[]>,
);

/**
 * Converts a value from one unit to another within the same category.
 * @param value The numerical value to convert.
 * @param fromUnit The unit to convert from.
 * @param toUnit The unit to convert to.
 * @param category The measurement category (e.g., Length, Mass).
 * @returns The converted value.
 * @throws Error if units are incompatible, unknown, or belong to different categories.
 */
export function convertUnit(value: number, fromUnit: string, toUnit: string, category: UnitCategory): number {
  if (fromUnit === toUnit) {
    return value;
  }

  const categoryFactors = factors[category];
  if (!categoryFactors) {
    throw new Error(`Unknown or unsupported category: ${category}`);
  }

  const fromFactor = categoryFactors[fromUnit];
  const toFactor = categoryFactors[toUnit];

  if (fromFactor === undefined || toFactor === undefined) {
    throw new Error(`Unknown unit in category ${category}: ${fromFactor === undefined ? fromUnit : toUnit}`);
  }

  // Special handling for Temperature
  if (category === "Temperature") {
    let valueKelvin: number;
    // Convert input value to Kelvin (base unit)
    if (fromUnit === "C") {
      valueKelvin = value + 273.15;
    } else if (fromUnit === "F") {
      valueKelvin = (value - 32) * (5 / 9) + 273.15;
    } else if (fromUnit === "R") {
      valueKelvin = value * (5 / 9);
    } else {
      // fromUnit === 'K'
      valueKelvin = value;
    }

    // Check if Kelvin temperature is physically valid
    if (valueKelvin < 0) {
      throw new Error("Temperature cannot be below absolute zero (0 K).");
    }

    // Convert from Kelvin to the target unit
    if (toUnit === "C") {
      return valueKelvin - 273.15;
    } else if (toUnit === "F") {
      return (valueKelvin - 273.15) * (9 / 5) + 32;
    } else if (toUnit === "R") {
      return valueKelvin * (9 / 5);
    } else {
      // toUnit === 'K'
      return valueKelvin;
    }
  }

  // Standard conversion for other categories
  const valueInBaseUnit = value * fromFactor;
  const valueInTargetUnit = valueInBaseUnit / toFactor;

  return valueInTargetUnit;
}

// ---------------------------------------------------------------------------
// Tool Definition
// ---------------------------------------------------------------------------

const unitConverterCategorySchema = z.enum([
  "Length",
  "Mass",
  "Time",
  "Temperature",
  "Velocity",
  "Acceleration",
  "Pressure",
  "Force",
  "Energy",
  "Power",
  "Area",
  "Volume",
  "Angle",
  "Density",
  "Mass Flow",
]);

export const unitConverterTools: ToolManifest = {
  toolKey: "unit-converter",
  tags: ["units", "conversion", "length", "mass", "temperature"],
  operations: [
    {
      operation: "convertUnit",
      description: "Convert values between units inside the same category.",
      inputSchema: z.object({
        value: z.number(),
        fromUnit: z.string().min(1),
        toUnit: z.string().min(1),
        category: unitConverterCategorySchema,
      }),
      execute: (input) => ({
        result: convertUnit(input.value, input.fromUnit, input.toUnit, input.category),
      }),
    },
    {
      operation: "getUnitsForCategory",
      description: "List supported units for a category.",
      inputSchema: z.object({ category: unitConverterCategorySchema }),
      execute: (input) => ({ units: getUnitsForCategory(input.category) }),
    },
  ],
};
