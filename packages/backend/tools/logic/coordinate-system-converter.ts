import { z } from "zod";
import type { ToolManifest } from "../types";

// Coordinate conversions between Geodetic (WGS84) and ECEF

export type LLA = {
  latDeg: number; // latitude in degrees
  lonDeg: number; // longitude in degrees
  alt: number; // altitude above ellipsoid in meters
};

export type ECEF = {
  x: number; // meters
  y: number; // meters
  z: number; // meters
};

export type UtmHemisphere = "N" | "S";

export type UTM = {
  zone: number;
  hemisphere: UtmHemisphere;
  easting: number; // meters
  northing: number; // meters, includes southern false northing when hemisphere is S
  band?: string;
};

export type MGRS = {
  mgrs: string;
  precision: number;
};

// WGS84 ellipsoid constants
const WGS84_A = 6378137.0; // semi-major axis (m)
const WGS84_F = 1 / 298.257223563; // flattening
const WGS84_E2 = WGS84_F * (2 - WGS84_F); // first eccentricity squared
const WGS84_B = WGS84_A * (1 - WGS84_F); // semi-minor axis (m)
const WGS84_E2_PRIME = (WGS84_A * WGS84_A - WGS84_B * WGS84_B) / (WGS84_B * WGS84_B);
const UTM_K0 = 0.9996;
const UTM_FALSE_EASTING = 500000;
const UTM_FALSE_NORTHING = 10000000;
const UTM_MIN_LAT = -80;
const UTM_MAX_LAT = 84;
const MGRS_BANDS = "CDEFGHJKLMNPQRSTUVWX";
const MGRS_COLUMN_SETS = ["ABCDEFGH", "JKLMNPQR", "STUVWXYZ"] as const;
const MGRS_ROW_SETS = ["ABCDEFGHJKLMNPQRSTUV", "FGHJKLMNPQRSTUVABCDE"] as const;

const degToRad = (deg: number): number => (deg * Math.PI) / 180;
const radToDeg = (rad: number): number => (rad * 180) / Math.PI;
const normalizeLongitude = (lonDeg: number): number => {
  if (lonDeg === 180) return 180;
  return ((((lonDeg + 180) % 360) + 360) % 360) - 180;
};

const assertFinite = (value: number, name: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${name} must be a finite number.`);
  }
};

const validateLatLon = (latDeg: number, lonDeg: number) => {
  assertFinite(latDeg, "Latitude");
  assertFinite(lonDeg, "Longitude");

  if (latDeg < -90 || latDeg > 90) {
    throw new Error("Latitude must be between -90 and 90 degrees.");
  }

  if (lonDeg < -180 || lonDeg > 180) {
    throw new Error("Longitude must be between -180 and 180 degrees.");
  }
};

const validateUtmLatLon = (latDeg: number, lonDeg: number) => {
  validateLatLon(latDeg, lonDeg);

  if (latDeg < UTM_MIN_LAT || latDeg > UTM_MAX_LAT) {
    throw new Error("UTM and MGRS are valid from 80°S to 84°N.");
  }
};

const getUtmZone = (latDeg: number, lonDeg: number): number => {
  const lon = normalizeLongitude(lonDeg);
  let zone = Math.floor((lon + 180) / 6) + 1;
  if (lon === 180) zone = 60;

  if (latDeg >= 56 && latDeg < 64 && lon >= 3 && lon < 12) {
    return 32;
  }

  if (latDeg >= 72 && latDeg < 84) {
    if (lon >= 0 && lon < 9) return 31;
    if (lon >= 9 && lon < 21) return 33;
    if (lon >= 21 && lon < 33) return 35;
    if (lon >= 33 && lon < 42) return 37;
  }

  return zone;
};

const getBandForLatitude = (latDeg: number): string => {
  validateUtmLatLon(latDeg, 0);
  const index = Math.min(Math.floor((latDeg + 80) / 8), MGRS_BANDS.length - 1);
  // Validated latitude and the upper clamp keep the index within the band string.
  return MGRS_BANDS[index]!;
};

const getBandLatitudeRange = (band: string): { min: number; max: number } => {
  const bandIndex = MGRS_BANDS.indexOf(band);
  if (bandIndex === -1) {
    throw new Error("MGRS band must be one of C-H, J-N, or P-X.");
  }

  const min = -80 + bandIndex * 8;
  return { min, max: band === "X" ? 84 : min + 8 };
};

const getCentralMeridianRad = (zone: number): number => degToRad((zone - 1) * 6 - 180 + 3);

// Convert geodetic LLA to ECEF XYZ (meters)
// ECEF coordinate system:
// - X-axis: Points toward intersection of equator and prime meridian (0° lat, 0° lon)
// - Y-axis: Points toward intersection of equator and 90° East longitude (0° lat, 90° lon)
// - Z-axis: Points toward North Pole (90° lat, any lon)
export function llaToEcef(lla: LLA): ECEF {
  validateLatLon(lla.latDeg, lla.lonDeg);
  assertFinite(lla.alt, "Altitude");

  const lat = degToRad(lla.latDeg);
  const lon = degToRad(lla.lonDeg);
  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const cosLon = Math.cos(lon);
  const sinLon = Math.sin(lon);

  // Prime vertical radius of curvature
  const N = WGS84_A / Math.sqrt(1 - WGS84_E2 * sinLat * sinLat);

  const x = (N + lla.alt) * cosLat * cosLon;
  const y = (N + lla.alt) * cosLat * sinLon;
  const z = (N * (1 - WGS84_E2) + lla.alt) * sinLat;

  return { x, y, z };
}

// Convert ECEF XYZ (meters) to geodetic LLA
export function ecefToLla(ecef: ECEF): LLA {
  const { x, y, z } = ecef;
  assertFinite(x, "X");
  assertFinite(y, "Y");
  assertFinite(z, "Z");

  const p = Math.sqrt(x * x + y * y);

  // Handle pole singularity
  if (p < 1e-9) {
    const lat = z >= 0 ? 90 : -90;
    const lon = 0;
    const N = WGS84_A / Math.sqrt(1 - WGS84_E2);
    const alt = Math.abs(z) - N * (1 - WGS84_E2);
    return { latDeg: lat, lonDeg: lon, alt };
  }

  const theta = Math.atan2(z * WGS84_A, p * WGS84_B);
  const sinTheta = Math.sin(theta);
  const cosTheta = Math.cos(theta);

  const lon = Math.atan2(y, x); // [-pi, pi]
  const lat = Math.atan2(
    z + WGS84_E2_PRIME * WGS84_B * sinTheta * sinTheta * sinTheta,
    p - WGS84_E2 * WGS84_A * cosTheta * cosTheta * cosTheta,
  );

  const sinLat = Math.sin(lat);
  const N = WGS84_A / Math.sqrt(1 - WGS84_E2 * sinLat * sinLat);
  const alt = p / Math.cos(lat) - N;

  return { latDeg: radToDeg(lat), lonDeg: radToDeg(lon), alt };
}

export function llaToUtm(lla: LLA): UTM {
  validateUtmLatLon(lla.latDeg, lla.lonDeg);

  const zone = getUtmZone(lla.latDeg, lla.lonDeg);
  const hemisphere: UtmHemisphere = lla.latDeg >= 0 ? "N" : "S";
  const band = getBandForLatitude(lla.latDeg);
  const lat = degToRad(lla.latDeg);
  const lon = degToRad(normalizeLongitude(lla.lonDeg));
  const lon0 = getCentralMeridianRad(zone);
  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const tanLat = Math.tan(lat);
  const e4 = WGS84_E2 * WGS84_E2;
  const e6 = e4 * WGS84_E2;
  const n = WGS84_A / Math.sqrt(1 - WGS84_E2 * sinLat * sinLat);
  const t = tanLat * tanLat;
  const c = WGS84_E2_PRIME * cosLat * cosLat;
  const a = cosLat * (lon - lon0);
  const meridionalArc =
    WGS84_A *
    ((1 - WGS84_E2 / 4 - (3 * e4) / 64 - (5 * e6) / 256) * lat -
      ((3 * WGS84_E2) / 8 + (3 * e4) / 32 + (45 * e6) / 1024) * Math.sin(2 * lat) +
      ((15 * e4) / 256 + (45 * e6) / 1024) * Math.sin(4 * lat) -
      ((35 * e6) / 3072) * Math.sin(6 * lat));

  const easting =
    UTM_FALSE_EASTING +
    UTM_K0 *
      n *
      (a +
        ((1 - t + c) * Math.pow(a, 3)) / 6 +
        ((5 - 18 * t + t * t + 72 * c - 58 * WGS84_E2_PRIME) * Math.pow(a, 5)) / 120);

  let northing =
    UTM_K0 *
    (meridionalArc +
      n *
        tanLat *
        ((a * a) / 2 +
          ((5 - t + 9 * c + 4 * c * c) * Math.pow(a, 4)) / 24 +
          ((61 - 58 * t + t * t + 600 * c - 330 * WGS84_E2_PRIME) * Math.pow(a, 6)) / 720));

  if (hemisphere === "S") {
    northing += UTM_FALSE_NORTHING;
  }

  return { zone, hemisphere, easting, northing, band };
}

export function utmToLla(utm: UTM): LLA {
  const { zone, hemisphere, easting, northing } = utm;
  if (!Number.isInteger(zone) || zone < 1 || zone > 60) {
    throw new Error("UTM zone must be an integer from 1 to 60.");
  }
  if (hemisphere !== "N" && hemisphere !== "S") {
    throw new Error("UTM hemisphere must be N or S.");
  }
  assertFinite(easting, "UTM easting");
  assertFinite(northing, "UTM northing");
  if (easting < 100000 || easting > 900000) {
    throw new Error("UTM easting should be between 100,000 m and 900,000 m.");
  }
  if (northing < 0 || northing > UTM_FALSE_NORTHING) {
    throw new Error("UTM northing should be between 0 m and 10,000,000 m.");
  }

  const x = easting - UTM_FALSE_EASTING;
  const y = hemisphere === "S" ? northing - UTM_FALSE_NORTHING : northing;
  const e4 = WGS84_E2 * WGS84_E2;
  const e6 = e4 * WGS84_E2;
  const meridionalArc = y / UTM_K0;
  const mu = meridionalArc / (WGS84_A * (1 - WGS84_E2 / 4 - (3 * e4) / 64 - (5 * e6) / 256));
  const e1 = (1 - Math.sqrt(1 - WGS84_E2)) / (1 + Math.sqrt(1 - WGS84_E2));
  const e12 = e1 * e1;
  const e13 = e12 * e1;
  const e14 = e13 * e1;
  const fp =
    mu +
    ((3 * e1) / 2 - (27 * e13) / 32) * Math.sin(2 * mu) +
    ((21 * e12) / 16 - (55 * e14) / 32) * Math.sin(4 * mu) +
    ((151 * e13) / 96) * Math.sin(6 * mu) +
    ((1097 * e14) / 512) * Math.sin(8 * mu);

  const sinFp = Math.sin(fp);
  const cosFp = Math.cos(fp);
  const tanFp = Math.tan(fp);
  const c1 = WGS84_E2_PRIME * cosFp * cosFp;
  const t1 = tanFp * tanFp;
  const n1 = WGS84_A / Math.sqrt(1 - WGS84_E2 * sinFp * sinFp);
  const r1 = (WGS84_A * (1 - WGS84_E2)) / Math.pow(1 - WGS84_E2 * sinFp * sinFp, 1.5);
  const d = x / (n1 * UTM_K0);
  const lat =
    fp -
    ((n1 * tanFp) / r1) *
      ((d * d) / 2 -
        ((5 + 3 * t1 + 10 * c1 - 4 * c1 * c1 - 9 * WGS84_E2_PRIME) * Math.pow(d, 4)) / 24 +
        ((61 + 90 * t1 + 298 * c1 + 45 * t1 * t1 - 252 * WGS84_E2_PRIME - 3 * c1 * c1) * Math.pow(d, 6)) / 720);
  const lon =
    getCentralMeridianRad(zone) +
    (d -
      ((1 + 2 * t1 + c1) * Math.pow(d, 3)) / 6 +
      ((5 - 2 * c1 + 28 * t1 - 3 * c1 * c1 + 8 * WGS84_E2_PRIME + 24 * t1 * t1) * Math.pow(d, 5)) / 120) /
      cosFp;

  return { latDeg: radToDeg(lat), lonDeg: normalizeLongitude(radToDeg(lon)), alt: 0 };
}

export function utmToMgrs(utm: UTM, precision = 5): MGRS {
  if (!Number.isInteger(precision) || precision < 0 || precision > 5) {
    throw new Error("MGRS precision must be an integer from 0 to 5.");
  }

  const lla = utmToLla(utm);
  const band = utm.band ?? getBandForLatitude(lla.latDeg);
  // utmToLla validated an integer zone from 1 to 60.
  const columnSet = MGRS_COLUMN_SETS[((utm.zone - 1) % 3) as 0 | 1 | 2];
  const rowSet = MGRS_ROW_SETS[((utm.zone - 1) % 2) as 0 | 1];
  const columnIndex = Math.floor(utm.easting / 100000) - 1;
  const rowIndex = Math.floor(utm.northing / 100000) % 20;
  const columnLetter = columnSet[columnIndex];
  const rowLetter = rowSet[rowIndex];

  if (!columnLetter || !rowLetter) {
    throw new Error("UTM coordinate is outside the supported MGRS grid square range.");
  }

  const scale = Math.pow(10, 5 - precision);
  const eastingRemainder = Math.floor((utm.easting % 100000) / scale);
  const northingRemainder = Math.floor((utm.northing % 100000) / scale);
  const suffix =
    precision === 0
      ? ""
      : `${String(eastingRemainder).padStart(precision, "0")}${String(northingRemainder).padStart(precision, "0")}`;

  return { mgrs: `${utm.zone}${band}${columnLetter}${rowLetter}${suffix}`, precision };
}

export function llaToMgrs(lla: LLA, precision = 5): MGRS {
  return utmToMgrs(llaToUtm(lla), precision);
}

export function mgrsToUtm(mgrsInput: string): UTM {
  const normalized = mgrsInput.toUpperCase().replace(/\s+/g, "");
  const match = normalized.match(/^(\d{1,2})([C-HJ-NP-X])([A-HJ-NP-Z])([A-HJ-NP-V])(\d*)$/);
  if (!match) {
    throw new Error("MGRS must contain zone, band, 100 km grid letters, and an even number of digits.");
  }

  // All five capture groups participate in a successful match; digits may be empty.
  const [, zoneText, band, columnLetter, rowLetter, digits] = match as [string, string, string, string, string, string];
  if (digits.length % 2 !== 0 || digits.length > 10) {
    throw new Error("MGRS numeric precision must use an even number of digits up to 10.");
  }

  const zone = Number(zoneText);
  if (!Number.isInteger(zone) || zone < 1 || zone > 60) {
    throw new Error("MGRS zone must be an integer from 1 to 60.");
  }

  // The validated positive integer zone bounds both modulo results.
  const columnSet = MGRS_COLUMN_SETS[((zone - 1) % 3) as 0 | 1 | 2];
  const rowSet = MGRS_ROW_SETS[((zone - 1) % 2) as 0 | 1];
  const columnIndex = columnSet.indexOf(columnLetter);
  const rowIndex = rowSet.indexOf(rowLetter);
  if (columnIndex === -1 || rowIndex === -1) {
    throw new Error("MGRS 100 km grid letters are not valid for the UTM zone.");
  }

  const precision = digits.length / 2;
  const eastingDigits = digits.slice(0, precision);
  const northingDigits = digits.slice(precision);
  const scale = Math.pow(10, 5 - precision);
  const easting = (columnIndex + 1) * 100000 + (eastingDigits ? Number(eastingDigits) * scale : 0);
  let northing = rowIndex * 100000 + (northingDigits ? Number(northingDigits) * scale : 0);
  const { min, max } = getBandLatitudeRange(band);
  const hemisphere: UtmHemisphere = band >= "N" ? "N" : "S";

  while (northing <= UTM_FALSE_NORTHING) {
    const candidate = utmToLla({ zone, hemisphere, easting, northing });
    if (candidate.latDeg >= min && candidate.latDeg < max) {
      return { zone, hemisphere, easting, northing, band };
    }
    northing += 2000000;
  }

  throw new Error("MGRS reference could not be placed within its latitude band.");
}

export function mgrsToLla(mgrsInput: string): LLA {
  return utmToLla(mgrsToUtm(mgrsInput));
}

export function metersToFeet(m: number): number {
  return m * 3.28084;
}

export function feetToMeters(ft: number): number {
  return ft / 3.28084;
}

export function metersToNauticalMiles(m: number): number {
  return m / 1852;
}

export function nauticalMilesToMeters(nmi: number): number {
  return nmi * 1852;
}

export function metersToKilometers(m: number): number {
  return m / 1000;
}

export function kilometersToMeters(km: number): number {
  return km * 1000;
}

// DMS (Degrees, Minutes, Seconds) conversion functions
export function degreesToDMS(deg: number): { degrees: number; minutes: number; seconds: number } {
  const absDeg = Math.abs(deg);
  const degrees = Math.floor(absDeg);
  const minutesFloat = (absDeg - degrees) * 60;
  const minutes = Math.floor(minutesFloat);
  const seconds = (minutesFloat - minutes) * 60;

  return {
    degrees: deg < 0 ? -degrees : degrees,
    minutes,
    seconds,
  };
}

export function dmsToDegrees(dms: { degrees: number; minutes: number; seconds: number }): number {
  const absDeg = Math.abs(dms.degrees);
  const sign = dms.degrees < 0 ? -1 : 1;
  return sign * (absDeg + dms.minutes / 60 + dms.seconds / 3600);
}

export function formatNumber(num: number, digits = 6): string {
  if (!Number.isFinite(num)) return "N/A";
  // Prefer concise format without trailing zeros
  const str = num.toPrecision(digits);
  return str.replace(/\.0+($|e)/, "$1").replace(/(\.\d*?)0+($|e)/, "$1$2");
}

// ---------------------------------------------------------------------------
// Tool Definition
// ---------------------------------------------------------------------------

const llaInputSchema = z.object({
  latDeg: z.number().min(-90).max(90),
  lonDeg: z.number().min(-180).max(180),
  alt: z.number(),
});

const ecefInputSchema = z.object({
  x: z.number(),
  y: z.number(),
  z: z.number(),
});

const utmInputSchema = z.object({
  zone: z.number().int().min(1).max(60),
  hemisphere: z.enum(["N", "S"]),
  easting: z.number(),
  northing: z.number(),
  band: z.string().optional(),
});

const mgrsInputSchema = z.object({
  mgrs: z.string().min(1),
});

const utmMgrsPrecisionSchema = utmInputSchema.extend({
  precision: z.number().int().min(0).max(5).default(5),
});

const mgrsPrecisionSchema = z.object({
  latDeg: z.number().min(-80).max(84),
  lonDeg: z.number().min(-180).max(180),
  alt: z.number().default(0),
  precision: z.number().int().min(0).max(5).default(5),
});

export const coordinateSystemConverterTools: ToolManifest = {
  toolKey: "coordinate-system-converter",
  tags: ["coordinates", "geodesy", "ecef", "lla", "utm", "mgrs", "navigation"],
  operations: [
    {
      operation: "llaToEcef",
      description: "Convert geodetic coordinates (lat/lon/alt) to ECEF XYZ.",
      inputSchema: llaInputSchema,
      execute: (input) => llaToEcef(input),
    },
    {
      operation: "ecefToLla",
      description: "Convert ECEF XYZ coordinates to geodetic lat/lon/alt.",
      inputSchema: ecefInputSchema,
      execute: (input) => ecefToLla(input),
    },
    {
      operation: "llaToUtm",
      description: "Convert geodetic coordinates to UTM zone, hemisphere, easting, and northing.",
      inputSchema: llaInputSchema,
      execute: (input) => llaToUtm(input),
    },
    {
      operation: "utmToLla",
      description: "Convert UTM zone, hemisphere, easting, and northing to geodetic coordinates.",
      inputSchema: utmInputSchema,
      execute: (input) => utmToLla(input),
    },
    {
      operation: "llaToMgrs",
      description: "Convert geodetic coordinates to a Military Grid Reference System string.",
      inputSchema: mgrsPrecisionSchema,
      execute: (input) => llaToMgrs(input, input.precision),
    },
    {
      operation: "mgrsToUtm",
      description: "Convert an MGRS reference to UTM zone, hemisphere, easting, and northing.",
      inputSchema: mgrsInputSchema,
      execute: (input) => mgrsToUtm(input.mgrs),
    },
    {
      operation: "utmToMgrs",
      description: "Convert UTM zone, hemisphere, easting, and northing to an MGRS reference.",
      inputSchema: utmMgrsPrecisionSchema,
      execute: (input) => utmToMgrs(input, input.precision),
    },
    {
      operation: "mgrsToLla",
      description: "Convert an MGRS reference to geodetic latitude and longitude.",
      inputSchema: mgrsInputSchema,
      execute: (input) => mgrsToLla(input.mgrs),
    },
  ],
};
