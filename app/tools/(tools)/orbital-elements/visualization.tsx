"use client";

import { Suspense } from "react";
import { CameraControls, Line, Text } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";

import type { OrbitalElementsFromStateVectorResult } from "@packages/backend/tools/logic/orbital-elements";

interface OrbitalElementsVisualizationProps {
  elements: OrbitalElementsFromStateVectorResult;
}

const DEG_TO_RAD = Math.PI / 180;
const SEGMENTS = 192;
const EARTH_RADIUS = 0.32;

const EQUATOR_POINTS = makeCirclePoints(0.78, 0);
const MERIDIAN_POINTS = makeMeridianPoints(0.78);

function format(value: number, digits = 2) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

function makeCirclePoints(radius: number, z: number): Array<[number, number, number]> {
  const points: Array<[number, number, number]> = [];
  for (let index = 0; index <= SEGMENTS; index += 1) {
    const angle = (index / SEGMENTS) * Math.PI * 2;
    points.push([radius * Math.cos(angle), radius * Math.sin(angle), z]);
  }
  return points;
}

function makeMeridianPoints(radius: number): Array<[number, number, number]> {
  const points: Array<[number, number, number]> = [];
  for (let index = 0; index <= SEGMENTS; index += 1) {
    const angle = (index / SEGMENTS) * Math.PI * 2;
    points.push([0, radius * Math.cos(angle), radius * Math.sin(angle)]);
  }
  return points;
}

function perifocalToInertial(
  radius: number,
  trueAnomalyRad: number,
  elements: OrbitalElementsFromStateVectorResult,
): [number, number, number] {
  const raanRad = elements.raanDeg * DEG_TO_RAD;
  const inclinationRad = elements.inclinationDeg * DEG_TO_RAD;
  const periapsisRad = elements.argumentOfPeriapsisDeg * DEG_TO_RAD;
  const argumentRad = periapsisRad + trueAnomalyRad;
  const cosRaan = Math.cos(raanRad);
  const sinRaan = Math.sin(raanRad);
  const cosI = Math.cos(inclinationRad);
  const sinI = Math.sin(inclinationRad);
  const cosU = Math.cos(argumentRad);
  const sinU = Math.sin(argumentRad);

  return [
    radius * (cosRaan * cosU - sinRaan * sinU * cosI),
    radius * (sinRaan * cosU + cosRaan * sinU * cosI),
    radius * (sinU * sinI),
  ];
}

function makeOrbitSamples(elements: OrbitalElementsFromStateVectorResult) {
  const eccentricity = Math.min(Math.max(elements.eccentricity, 0), 3);
  const maxTrueAnomaly = eccentricity > 1 ? Math.acos(-1 / eccentricity) - 8 * DEG_TO_RAD : Math.PI;
  const start = eccentricity > 1 ? -maxTrueAnomaly : 0;
  const end = eccentricity > 1 ? maxTrueAnomaly : Math.PI * 2;
  const points: Array<[number, number, number]> = [];
  const radii: number[] = [];

  for (let index = 0; index <= SEGMENTS; index += 1) {
    const anomaly = start + (index / SEGMENTS) * (end - start);
    const radius = elements.semiLatusRectumKm / Math.max(0.08, 1 + eccentricity * Math.cos(anomaly));
    radii.push(radius);
    points.push(perifocalToInertial(radius, anomaly, elements));
  }

  const maxRadius = Math.max(...radii.map((radius) => Math.abs(radius)), elements.radiusKm, 1);
  const scale = 1.58 / maxRadius;
  return {
    points: points.map(([x, y, z]) => [x * scale, y * scale, z * scale] as [number, number, number]),
    scale,
  };
}

function makeNodeLine(
  elements: OrbitalElementsFromStateVectorResult,
): [[number, number, number], [number, number, number]] {
  const raanRad = elements.raanDeg * DEG_TO_RAD;
  const radius = 1.86;
  return [
    [-radius * Math.cos(raanRad), -radius * Math.sin(raanRad), 0],
    [radius * Math.cos(raanRad), radius * Math.sin(raanRad), 0],
  ];
}

function OrbitScene({ elements }: OrbitalElementsVisualizationProps) {
  const orbit = makeOrbitSamples(elements);
  const spacecraft = perifocalToInertial(elements.radiusKm, elements.trueAnomalyDeg * DEG_TO_RAD, elements).map(
    (coordinate) => coordinate * orbit.scale,
  ) as [number, number, number];
  const periapsis = perifocalToInertial(elements.periapsisRadiusKm, 0, elements).map(
    (coordinate) => coordinate * orbit.scale,
  ) as [number, number, number];
  const nodeLine = makeNodeLine(elements);
  const radiusLine: [[number, number, number], [number, number, number]] = [[0, 0, 0], spacecraft];
  const periapsisLine: [[number, number, number], [number, number, number]] = [[0, 0, 0], periapsis];
  const nodeLabel = nodeLine[1];
  const planeLabel = orbit.points[Math.floor(orbit.points.length * 0.38)] ?? [0, 0, 0];

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 3.5, 4]} intensity={2.1} />
      <hemisphereLight intensity={0.55} color="#ffffff" groundColor="#1f2937" />

      <mesh>
        <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
        <meshStandardMaterial color="#2f7fc1" roughness={0.74} metalness={0.02} />
      </mesh>

      <Line points={EQUATOR_POINTS} color="#d6deea" transparent opacity={0.44} lineWidth={1.4} />
      <Line points={MERIDIAN_POINTS} color="#d6deea" transparent opacity={0.22} lineWidth={1.2} />
      <Line
        points={[
          [0, 0, -1],
          [0, 0, 1],
        ]}
        color="#d6deea"
        dashed
        dashSize={0.07}
        gapSize={0.06}
        transparent
        opacity={0.7}
      />

      <Line points={orbit.points} color="#5aa0ff" lineWidth={4} />
      <Line points={nodeLine} color="#b78cff" lineWidth={3} />
      <Line points={radiusLine} color="#f4c542" lineWidth={3.5} />
      <Line points={periapsisLine} color="#7dd3fc" lineWidth={2.5} dashed dashSize={0.08} gapSize={0.06} />

      <mesh position={spacecraft}>
        <sphereGeometry args={[0.055, 24, 24]} />
        <meshStandardMaterial color="#f4c542" emissive="#f4c542" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={periapsis}>
        <sphereGeometry args={[0.04, 20, 20]} />
        <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.2} />
      </mesh>

      <Text position={[0.08, 0, 1.1]} fontSize={0.075} color="#d6deea" anchorX="left">
        inertial Z
      </Text>
      <Text position={[nodeLabel[0], nodeLabel[1], 0.08]} fontSize={0.075} color="#d7c1ff" anchorX="left">
        node line
      </Text>
      <Text position={[spacecraft[0], spacecraft[1], spacecraft[2] + 0.16]} fontSize={0.075} color="#f4c542">
        spacecraft
      </Text>
      <Text position={[planeLabel[0], planeLabel[1], planeLabel[2] + 0.16]} fontSize={0.075} color="#9ec4ff">
        orbit plane
      </Text>
      <Text position={[periapsis[0], periapsis[1], periapsis[2] - 0.14]} fontSize={0.07} color="#7dd3fc">
        periapsis
      </Text>

      <CameraControls makeDefault minDistance={2.2} maxDistance={6} />
    </>
  );
}

export function OrbitalElementsVisualization({ elements }: OrbitalElementsVisualizationProps) {
  return (
    <div className="grid gap-4">
      <div className="bg-background h-[430px] min-h-[360px] overflow-hidden rounded-md">
        <Canvas camera={{ position: [2.7, 2.2, 2.8], fov: 47, near: 0.01, far: 100 }}>
          <Suspense fallback={null}>
            <OrbitScene elements={elements} />
          </Suspense>
        </Canvas>
      </div>

      <div className="grid gap-4 text-sm sm:grid-cols-4">
        <div>
          <p className="text-muted-foreground text-xs">Blue path</p>
          <p className="text-foreground mt-1 font-semibold">{elements.orbitType} osculating conic</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">Purple line</p>
          <p className="text-foreground mt-1 font-semibold">RAAN {format(elements.raanDeg, 2)} deg</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">Yellow radius</p>
          <p className="text-foreground mt-1 font-semibold">nu {format(elements.trueAnomalyDeg, 2)} deg</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">Plane tilt</p>
          <p className="text-foreground mt-1 font-semibold">i {format(elements.inclinationDeg, 2)} deg</p>
        </div>
      </div>
    </div>
  );
}
