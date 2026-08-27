import { z } from "zod";
import type { ToolManifest } from "../types";

const RAD_TO_DEG = 180 / Math.PI;
const TWO_PI = 2 * Math.PI;
const EPSILON = 1e-10;

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface OrbitalElementsFromStateVectorInput {
  gravitationalParameterKm3S2: number;
  positionKm: Vector3;
  velocityKms: Vector3;
}

export interface OrbitalElementsFromStateVectorResult {
  gravitationalParameterKm3S2: number;
  positionKm: Vector3;
  velocityKms: Vector3;
  radiusKm: number;
  speedKms: number;
  radialVelocityKms: number;
  specificAngularMomentumKm2S: number;
  specificOrbitalEnergyKm2S2: number;
  eccentricity: number;
  semiMajorAxisKm: number | null;
  semiLatusRectumKm: number;
  periapsisRadiusKm: number;
  apoapsisRadiusKm: number | null;
  periodSeconds: number | null;
  inclinationDeg: number;
  raanDeg: number;
  argumentOfPeriapsisDeg: number;
  trueAnomalyDeg: number;
  argumentOfLatitudeDeg: number | null;
  longitudeOfPeriapsisDeg: number | null;
  trueLongitudeDeg: number | null;
  orbitType: "circular" | "elliptic" | "parabolic" | "hyperbolic";
  planeType: "equatorial" | "inclined" | "polar" | "retrograde";
}

const vectorSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
  z: z.number().finite(),
});

function assertPositive(value: number, label: string) {
  if (value <= 0) {
    throw new Error(`${label} must be positive.`);
  }
}

function dot(a: Vector3, b: Vector3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function cross(a: Vector3, b: Vector3): Vector3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function magnitude(vector: Vector3): number {
  return Math.sqrt(dot(vector, vector));
}

function clampUnit(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

function normalizeDegrees(angleDeg: number): number {
  const normalized = angleDeg % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

function atan2Degrees(y: number, x: number): number {
  return normalizeDegrees(Math.atan2(y, x) * RAD_TO_DEG);
}

function classifyOrbit(eccentricity: number): OrbitalElementsFromStateVectorResult["orbitType"] {
  if (eccentricity < 1e-6) return "circular";
  if (Math.abs(eccentricity - 1) < 1e-6) return "parabolic";
  if (eccentricity < 1) return "elliptic";
  return "hyperbolic";
}

function classifyPlane(inclinationDeg: number): OrbitalElementsFromStateVectorResult["planeType"] {
  if (inclinationDeg < 1e-6 || Math.abs(inclinationDeg - 180) < 1e-6) return "equatorial";
  if (Math.abs(inclinationDeg - 90) < 1e-3) return "polar";
  if (inclinationDeg > 90) return "retrograde";
  return "inclined";
}

export function calculateOrbitalElementsFromStateVector(
  input: OrbitalElementsFromStateVectorInput,
): OrbitalElementsFromStateVectorResult {
  assertPositive(input.gravitationalParameterKm3S2, "Gravitational parameter");

  const radiusKm = magnitude(input.positionKm);
  const speedKms = magnitude(input.velocityKms);
  if (radiusKm <= EPSILON) {
    throw new Error("Position vector magnitude must be positive.");
  }
  if (speedKms <= EPSILON) {
    throw new Error("Velocity vector magnitude must be positive.");
  }

  const angularMomentum = cross(input.positionKm, input.velocityKms);
  const specificAngularMomentumKm2S = magnitude(angularMomentum);
  if (specificAngularMomentumKm2S <= EPSILON) {
    throw new Error("Position and velocity vectors must not be collinear.");
  }

  const mu = input.gravitationalParameterKm3S2;
  const radialVelocityKms = dot(input.positionKm, input.velocityKms) / radiusKm;
  const nodeVector = cross({ x: 0, y: 0, z: 1 }, angularMomentum);
  const nodeMagnitude = magnitude(nodeVector);
  const eccentricityVector = {
    x:
      ((speedKms ** 2 - mu / radiusKm) * input.positionKm.x -
        dot(input.positionKm, input.velocityKms) * input.velocityKms.x) /
      mu,
    y:
      ((speedKms ** 2 - mu / radiusKm) * input.positionKm.y -
        dot(input.positionKm, input.velocityKms) * input.velocityKms.y) /
      mu,
    z:
      ((speedKms ** 2 - mu / radiusKm) * input.positionKm.z -
        dot(input.positionKm, input.velocityKms) * input.velocityKms.z) /
      mu,
  };
  const eccentricity = magnitude(eccentricityVector);
  const specificOrbitalEnergyKm2S2 = speedKms ** 2 / 2 - mu / radiusKm;
  const semiMajorAxisKm =
    Math.abs(specificOrbitalEnergyKm2S2) <= EPSILON ? null : -mu / (2 * specificOrbitalEnergyKm2S2);
  const semiLatusRectumKm = specificAngularMomentumKm2S ** 2 / mu;
  const orbitType = classifyOrbit(eccentricity);
  const periapsisRadiusKm = semiLatusRectumKm / (1 + eccentricity);
  const apoapsisRadiusKm =
    orbitType === "elliptic" || orbitType === "circular" ? semiLatusRectumKm / (1 - eccentricity) : null;
  const periodSeconds =
    semiMajorAxisKm !== null && semiMajorAxisKm > 0 && orbitType !== "parabolic"
      ? TWO_PI * Math.sqrt(semiMajorAxisKm ** 3 / mu)
      : null;

  const inclinationDeg = Math.acos(clampUnit(angularMomentum.z / specificAngularMomentumKm2S)) * RAD_TO_DEG;
  const planeType = classifyPlane(inclinationDeg);
  const raanDeg = nodeMagnitude > EPSILON ? atan2Degrees(nodeVector.y, nodeVector.x) : 0;

  let argumentOfPeriapsisDeg = 0;
  let longitudeOfPeriapsisDeg: number | null = null;
  if (eccentricity > EPSILON && nodeMagnitude > EPSILON) {
    argumentOfPeriapsisDeg =
      Math.acos(clampUnit(dot(nodeVector, eccentricityVector) / (nodeMagnitude * eccentricity))) * RAD_TO_DEG;
    if (eccentricityVector.z < 0) {
      argumentOfPeriapsisDeg = 360 - argumentOfPeriapsisDeg;
    }
  } else if (eccentricity > EPSILON) {
    longitudeOfPeriapsisDeg = atan2Degrees(eccentricityVector.y, eccentricityVector.x);
  }

  let trueAnomalyDeg = 0;
  let argumentOfLatitudeDeg: number | null = null;
  let trueLongitudeDeg: number | null = null;
  if (eccentricity > EPSILON) {
    trueAnomalyDeg =
      Math.acos(clampUnit(dot(eccentricityVector, input.positionKm) / (eccentricity * radiusKm))) * RAD_TO_DEG;
    if (radialVelocityKms < 0) {
      trueAnomalyDeg = 360 - trueAnomalyDeg;
    }
  } else if (nodeMagnitude > EPSILON) {
    argumentOfLatitudeDeg =
      Math.acos(clampUnit(dot(nodeVector, input.positionKm) / (nodeMagnitude * radiusKm))) * RAD_TO_DEG;
    if (input.positionKm.z < 0) {
      argumentOfLatitudeDeg = 360 - argumentOfLatitudeDeg;
    }
  } else {
    trueLongitudeDeg = atan2Degrees(input.positionKm.y, input.positionKm.x);
  }

  return {
    gravitationalParameterKm3S2: mu,
    positionKm: input.positionKm,
    velocityKms: input.velocityKms,
    radiusKm,
    speedKms,
    radialVelocityKms,
    specificAngularMomentumKm2S,
    specificOrbitalEnergyKm2S2,
    eccentricity,
    semiMajorAxisKm,
    semiLatusRectumKm,
    periapsisRadiusKm,
    apoapsisRadiusKm,
    periodSeconds,
    inclinationDeg,
    raanDeg,
    argumentOfPeriapsisDeg,
    trueAnomalyDeg,
    argumentOfLatitudeDeg,
    longitudeOfPeriapsisDeg,
    trueLongitudeDeg,
    orbitType,
    planeType,
  };
}

export const orbitalElementsCalculatorTools: ToolManifest = {
  toolKey: "orbital-elements",
  tags: ["orbital-mechanics", "keplerian-elements", "state-vector", "eci", "classical-elements"],
  operations: [
    {
      operation: "calculateOrbitalElementsFromStateVector",
      description: "Convert an inertial position and velocity state vector into classical orbital elements.",
      inputSchema: z.object({
        gravitationalParameterKm3S2: z.number().positive(),
        positionKm: vectorSchema,
        velocityKms: vectorSchema,
      }),
      execute: (input) => calculateOrbitalElementsFromStateVector(input),
    },
  ],
};
