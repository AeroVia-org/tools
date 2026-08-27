export type DistanceUnit = "km" | "mi";

const MILES_PER_KILOMETER = 0.621371;
const KILOMETERS_PER_MILE = 1.60934;

function roundDistanceValue(value: number) {
  return Math.round(value * 10) / 10;
}

// Altitude
export const MtoFt = (m: number): number => m * 3.28084;
export const FttoM = (ft: number): number => ft / 3.28084;
export const MtoKm = (m: number): number => m / 1000;
export const KmtoM = (km: number): number => km * 1000;
export const MtoMi = (m: number): number => m / 1609.34;
export const MitoM = (mi: number): number => mi * 1609.34;

// Temperature
export const KtoC = (k: number): number => k - 273.15;
export const CtoK = (c: number): number => c + 273.15;
export const KtoF = (k: number): number => KtoC(k) * (9 / 5) + 32;
export const FtoK = (f: number): number => CtoK((f - 32) * (5 / 9));

// Pressure
export const PatoHpa = (pa: number): number => pa / 100;
export const HpatoPa = (hpa: number): number => hpa * 100;
export const PatoAtm = (pa: number): number => pa / 101325;
export const AtmtoPa = (atm: number): number => atm * 101325;
export const PatoBar = (pa: number): number => pa / 100000;
export const BartoPa = (bar: number): number => bar * 100000;

// Velocity
export const MStoKMH = (ms: number): number => ms * 3.6;
export const KMHtoMS = (kmh: number): number => kmh / 3.6;
export const MStoKMS = (ms: number): number => ms / 1000;
export const KMStoMS = (kms: number): number => kms * 1000;
export const MStoKnots = (ms: number): number => ms * 1.94384;
export const KnotsToMS = (knots: number): number => knots / 1.94384;

// Area
export const M2toFt2 = (m2: number): number => m2 * 10.7639;
export const Ft2toM2 = (ft2: number): number => ft2 / 10.7639;

// Distance display/input helpers
export function kilometersToMiles(kilometers: number) {
  return kilometers * MILES_PER_KILOMETER;
}

export function milesToKilometers(miles: number) {
  return miles * KILOMETERS_PER_MILE;
}

export function parseDistanceToKilometers(value: string, unit: DistanceUnit) {
  const parsedValue = Number(value);
  if (!Number.isFinite(parsedValue)) {
    return Number.NaN;
  }

  return unit === "km" ? parsedValue : milesToKilometers(parsedValue);
}

export function formatDistanceValue(value: number) {
  const roundedValue = roundDistanceValue(value);
  return Number.isInteger(roundedValue) ? String(roundedValue) : roundedValue.toFixed(1);
}

export function convertDistanceInputValue(value: string, fromUnit: DistanceUnit, toUnit: DistanceUnit) {
  if (fromUnit === toUnit) {
    return value;
  }

  const parsedValue = Number(value);
  if (!Number.isFinite(parsedValue)) {
    return value;
  }

  const nextValue = toUnit === "km" ? milesToKilometers(parsedValue) : kilometersToMiles(parsedValue);
  return formatDistanceValue(nextValue);
}

export function formatKilometersAndMiles(kilometers: number) {
  return `Within ${formatDistanceValue(kilometers)} km / ${formatDistanceValue(kilometersToMiles(kilometers))} mi`;
}
