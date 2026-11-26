/** Display conversions only. Calculation inputs and persisted quantities retain their declared units. */
export type UnitSystem = "metric" | "imperial";
export const normalizeUnitSystem = (value: unknown): UnitSystem => (value === "imperial" ? "imperial" : "metric");

type UnitDefinition = { dimension: string; scale: number; offset?: number; metric: string; imperial: string };
const definitions: Record<string, UnitDefinition> = {};
function define(dimension: string, metric: string, imperial: string, units: Record<string, number>, offset?: number) {
  for (const [unit, scale] of Object.entries(units)) definitions[unit] = { dimension, scale, metric, imperial, offset };
}
define("length", "m", "ft", { m: 1, ft: 0.3048, km: 1000, mi: 1609.344, nmi: 1852, mm: 0.001, cm: 0.01, in: 0.0254 });
define("speed", "m/s", "ft/s", {
  "m/s": 1,
  "ft/s": 0.3048,
  "ft/min": 0.00508,
  "km/s": 1000,
  "mi/s": 1609.344,
  "km/h": 1 / 3.6,
  kph: 1 / 3.6,
  mph: 0.44704,
  kt: 1852 / 3600,
  knot: 1852 / 3600,
  knots: 1852 / 3600,
});
define("mass", "kg", "lb", { kg: 1, lb: 0.45359237, g: 0.001, t: 1000 });
define("force", "N", "lbf", { N: 1, kN: 1000, lbf: 4.4482216152605 });
define("pressure", "Pa", "psi", {
  Pa: 1,
  hPa: 100,
  atm: 101325,
  bar: 100000,
  kPa: 1000,
  MPa: 1e6,
  GPa: 1e9,
  psi: 6894.757293168361,
  ksi: 6894757.293168361,
  Msi: 6894757293.168361,
  psf: 47.88025898033584,
});
define("power", "W", "hp", { W: 1, kW: 1000, MW: 1e6, hp: 745.6998715822702 });
define("area", "m2", "ft2", {
  m2: 1,
  "m²": 1,
  ha: 10000,
  acre: 4046.8564224,
  ft2: 0.09290304,
  "ft²": 0.09290304,
  mm2: 1e-6,
  "mm²": 1e-6,
  in2: 0.00064516,
  "in²": 0.00064516,
});
define("volume", "m3", "ft3", {
  m3: 1,
  "m³": 1,
  ft3: 0.028316846592,
  "ft³": 0.028316846592,
  L: 0.001,
  l: 0.001,
  "US gal": 0.003785411784,
});
define("inertia", "m4", "in4", { m4: 1, "m⁴": 1, in4: 4.162314256e-7, "in⁴": 4.162314256e-7 });
define("torque", "N m", "lbf ft", {
  "N m": 1,
  "kN m": 1000,
  "N·m": 1,
  Nm: 1,
  "lbf ft": 1.3558179483314004,
  "lb ft": 1.3558179483314004,
});
define("density", "kg/m3", "slug/ft3", {
  "kg/m3": 1,
  "kg/m³": 1,
  "slug/ft3": 515.3788183931961,
  "slug/ft³": 515.3788183931961,
});
define("massFlow", "kg/s", "lb/s", { "kg/s": 1, "lb/s": 0.45359237 });
define("specificEnergy", "km²/s²", "mi²/s²", { "km²/s²": 1e6, "km2/s2": 1e6, "mi²/s²": 2589988.110336 });
define("temperature", "K", "°F", { K: 1 });
define("temperature", "K", "°F", { C: 1, "°C": 1 }, 273.15);
define("temperature", "K", "°F", { F: 5 / 9, "°F": 5 / 9 }, 273.15 - (32 * 5) / 9);
define("lineLoad", "N/m", "lbf/ft", {
  "N/m": 1,
  "N/mm": 1000,
  "kN/m": 1000,
  "kN/mm": 1e6,
  "lbf/in": 4.4482216152605 / 0.0254,
  "lbf/ft": 4.4482216152605 / 0.3048,
});
define("flexuralStiffness", "kN m2", "lbf ft2", { "kN m2": 1000, "lbf ft2": 4.4482216152605 * 0.3048 ** 2 });
define("temperatureDifference", "Δ°C", "Δ°F", { ΔK: 1, "Δ°C": 1, "Δ°F": 5 / 9 });
define("acceleration", "m/s²", "ft/s²", { "m/s²": 1, "m/s2": 1, "ft/s²": 0.3048, "ft/s2": 0.3048 });
define("groundResolution", "m/px", "ft/px", { "m/px": 1, "cm/px": 0.01, "ft/px": 0.3048, "in/px": 0.0254 });
define("torsionalStiffness", "N m/rad", "lbf ft/rad", { "N m/rad": 1, "N·m/rad": 1, "lbf ft/rad": 1.3558179483314004 });
define("specificForce", "N/kg", "lbf/lb", { "N/kg": 1, "lbf/lb": 9.80665 });
define("impulse", "N s", "lbf s", { "N s": 1, "lbf s": 4.4482216152605 });
define("momentum", "N m s", "lbf ft s", { "N m s": 1, "N·m·s": 1, "lbf ft s": 1.3558179483314004 });
define("massInertia", "kg m²", "slug ft²", { "kg m²": 1, "slug ft²": 1.3558179483314004 });
define("massPerArea", "kg/m²", "lb/ft²", { "kg/m²": 1, "kg/m2": 1, "lb/ft²": 4.88242763638305 });
define("loading", "N/m²", "lbf/ft²", { "N/m²": 1, "N/m2": 1, "lbf/ft²": 47.88025898033584 });
define("decay", "m/day", "ft/day", { "m/day": 1, "ft/day": 0.3048 });
define("damping", "N s/m", "lbf s/ft", { "N s/m": 1, "lbf s/ft": 4.4482216152605 / 0.3048 });
define("fuelFlow", "kg/h", "lb/h", { "kg/h": 1, "lb/h": 0.45359237 });
const preferred: Record<string, [string, string]> = {
  ft: ["m", "ft"],
  "ft/s": ["m/s", "ft/s"],
  "ft/min": ["m/s", "ft/min"],
  lb: ["kg", "lb"],
  lbf: ["N", "lbf"],
  hp: ["W", "hp"],
  psi: ["Pa", "psi"],
  ksi: ["MPa", "ksi"],
  Msi: ["GPa", "Msi"],
  psf: ["Pa", "psf"],
  ft2: ["m2", "ft2"],
  "ft²": ["m²", "ft²"],
  ft3: ["m3", "ft3"],
  "ft³": ["m³", "ft³"],
  "slug/ft3": ["kg/m3", "slug/ft3"],
  "slug/ft³": ["kg/m³", "slug/ft³"],
  ha: ["ha", "acre"],
  "kN/mm": ["kN/mm", "lbf/in"],
  K: ["K", "K"],
  knot: ["m/s", "knot"],
  km: ["km", "mi"],
  mi: ["km", "mi"],
  mm: ["mm", "in"],
  cm: ["cm", "in"],
  in: ["mm", "in"],
  "km/s": ["km/s", "mi/s"],
  "mi/s": ["km/s", "mi/s"],
  "km/h": ["km/h", "mph"],
  kph: ["km/h", "mph"],
  mph: ["km/h", "mph"],
  kt: ["m/s", "kt"],
  knots: ["m/s", "kt"],
  nmi: ["km", "nmi"],
  mm2: ["mm2", "in2"],
  "mm²": ["mm²", "in²"],
  MPa: ["MPa", "ksi"],
  GPa: ["GPa", "Msi"],
  kPa: ["kPa", "psi"],
  kN: ["kN", "lbf"],
  kW: ["kW", "hp"],
  MW: ["MW", "hp"],
  L: ["L", "US gal"],
  l: ["L", "US gal"],
  C: ["°C", "°F"],
  "°C": ["°C", "°F"],
  F: ["°C", "°F"],
  "°F": ["°C", "°F"],
};
export function convertQuantity(value: number, fromUnit: string, toUnit: string): number {
  if (fromUnit === toUnit) return value;
  const from = definitions[fromUnit],
    to = definitions[toUnit];
  if (!from || !to || from.dimension !== to.dimension) throw new Error(`Incompatible units: ${fromUnit} and ${toUnit}`);
  return (value * from.scale + (from.offset ?? 0) - (to.offset ?? 0)) / to.scale;
}
export function displayQuantity(value: number, canonicalUnit: string, system: UnitSystem, preferredUnit?: string) {
  const definition = definitions[canonicalUnit];
  const unit =
    preferredUnit ??
    preferred[canonicalUnit]?.[system === "imperial" ? 1 : 0] ??
    (definition ? (system === "imperial" ? definition.imperial : canonicalUnit) : canonicalUnit);
  return { value: convertQuantity(value, canonicalUnit, unit), unit };
}
export function formatQuantity(
  value: number,
  canonicalUnit: string,
  system: UnitSystem,
  digits = 2,
  preferredUnit?: string,
) {
  if (!Number.isFinite(value)) return "—";
  const quantity = displayQuantity(value, canonicalUnit, system, preferredUnit);
  if (Object.is(quantity.value, -0)) quantity.value = 0;
  const number =
    quantity.value !== 0 && Math.abs(quantity.value) < 10 ** -digits
      ? quantity.value.toExponential(Math.min(digits, 3))
      : new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(quantity.value);
  return `${number}${quantity.unit ? ` ${quantity.unit}` : ""}`;
}
