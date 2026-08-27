"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Billboard, CameraControls, Line, Text } from "@react-three/drei";

interface OrbitPlane3DProps {
  altitudeKm: number;
  inclinationDeg: number;
  precessionDegPerDay: number;
  mode: "raan" | "sun-sync";
}

const DEG_TO_RAD = Math.PI / 180;
const SEGMENTS = 160;

const EQUATOR_POINTS = makeCirclePoints(1.04, 0);
const POLAR_MERIDIAN_POINTS = makePolarMeridianPoints();

function makeCirclePoints(radius: number, y: number): Array<[number, number, number]> {
  const points: Array<[number, number, number]> = [];
  for (let index = 0; index <= SEGMENTS; index += 1) {
    const angle = (index / SEGMENTS) * Math.PI * 2;
    points.push([radius * Math.cos(angle), y, radius * Math.sin(angle)]);
  }
  return points;
}

function makePolarMeridianPoints(): Array<[number, number, number]> {
  const points: Array<[number, number, number]> = [];
  for (let index = 0; index <= SEGMENTS; index += 1) {
    const angle = (index / SEGMENTS) * Math.PI * 2;
    points.push([0, Math.cos(angle), Math.sin(angle)]);
  }
  return points;
}

function rotateAroundY(point: [number, number, number], angleRad: number): [number, number, number] {
  const [x, y, z] = point;
  return [x * Math.cos(angleRad) + z * Math.sin(angleRad), y, -x * Math.sin(angleRad) + z * Math.cos(angleRad)];
}

function makeOrbitPoints(radius: number, inclinationDeg: number, raanDeg: number): Array<[number, number, number]> {
  const inclinationRad = inclinationDeg * DEG_TO_RAD;
  const raanRad = raanDeg * DEG_TO_RAD;
  const points: Array<[number, number, number]> = [];

  for (let index = 0; index <= SEGMENTS; index += 1) {
    const argument = (index / SEGMENTS) * Math.PI * 2;
    const x = radius * Math.cos(argument);
    const y = -radius * Math.sin(argument) * Math.sin(inclinationRad);
    const z = radius * Math.sin(argument) * Math.cos(inclinationRad);
    points.push(rotateAroundY([x, y, z], raanRad));
  }

  return points;
}

function makeNodeLine(radius: number, raanDeg: number): [[number, number, number], [number, number, number]] {
  const raanRad = raanDeg * DEG_TO_RAD;
  return [rotateAroundY([-radius, 0, 0], raanRad), rotateAroundY([radius, 0, 0], raanRad)];
}

function makePrecessionArc(precessionDegPerDay: number): Array<[number, number, number]> {
  const sign = precessionDegPerDay >= 0 ? 1 : -1;
  const sweep = Math.min(88, Math.max(22, Math.abs(precessionDegPerDay) * 54));
  const startDeg = sign > 0 ? -42 : 42;
  const points: Array<[number, number, number]> = [];

  for (let index = 0; index <= 42; index += 1) {
    const angle = (startDeg + sign * (index / 42) * sweep) * DEG_TO_RAD;
    points.push([1.55 * Math.cos(angle), 0.12, 1.55 * Math.sin(angle)]);
  }

  return points;
}

function makeSunRayPoints(): Array<[number, number, number]> {
  return [
    [-2.0, 0.78, -1.05],
    [-0.6, 0.38, -0.36],
    [0.62, 0.02, 0.26],
    [2.0, -0.36, 0.95],
  ];
}

function OrbitScene({ altitudeKm, inclinationDeg, precessionDegPerDay, mode }: OrbitPlane3DProps) {
  const orbitRadius = 1.2 + Math.min(0.24, Math.max(0, altitudeKm) / 25000);
  const raanDeg = mode === "sun-sync" ? -26 : 18;
  const orbitPoints = makeOrbitPoints(orbitRadius, inclinationDeg, raanDeg);
  const nodeLine = makeNodeLine(1.62, raanDeg);
  const precessionArc = makePrecessionArc(precessionDegPerDay);
  const sunRay = makeSunRayPoints();
  const satellite = orbitPoints[18];
  const nodeLabel = rotateAroundY([1.7, 0.04, 0], raanDeg);

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[-3, 4, 4]} intensity={2.1} />
      <hemisphereLight intensity={0.55} color="#ffffff" groundColor="#263241" />

      <mesh scale={[1.08, 1, 1.08]} receiveShadow>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color="#2f7fc1" roughness={0.72} metalness={0.02} />
      </mesh>

      <Line points={EQUATOR_POINTS} color="#ffffff" transparent opacity={0.38} lineWidth={1.5} />
      <Line points={POLAR_MERIDIAN_POINTS} color="#ffffff" transparent opacity={0.2} lineWidth={1.2} />
      <Line
        points={[
          [0, -1.42, 0],
          [0, 1.42, 0],
        ]}
        color="#a7b3c5"
        dashed
        dashSize={0.08}
        gapSize={0.06}
        transparent
        opacity={0.72}
      />

      {mode === "sun-sync" && (
        <>
          <Line points={sunRay} color="#f4c542" lineWidth={4} />
          <Billboard position={[-1.7, 0.96, -1.16]}>
            <Text fontSize={0.085} color="#f4c542" anchorX="center">
              Sun direction
            </Text>
          </Billboard>
        </>
      )}

      <Line points={orbitPoints} color="#5aa0ff" lineWidth={4} />
      <Line points={nodeLine} color="#e0b24a" lineWidth={2.5} transparent opacity={0.9} />
      <Line points={precessionArc} color="#e0b24a" lineWidth={4} />

      <mesh position={satellite}>
        <sphereGeometry args={[0.045, 24, 24]} />
        <meshStandardMaterial color="#f4c542" emissive="#f4c542" emissiveIntensity={0.35} />
      </mesh>

      <Billboard position={[0.1, 1.52, 0]}>
        <Text fontSize={0.075} color="#d6deea" anchorX="left">
          Earth spin axis
        </Text>
      </Billboard>
      <Billboard position={nodeLabel}>
        <Text fontSize={0.078} color="#e0b24a" anchorX="left">
          node line
        </Text>
      </Billboard>
      <Billboard position={[-1.36, -0.58, 0.42]}>
        <Text fontSize={0.078} color="#9ec4ff" anchorX="center">
          orbit plane
        </Text>
      </Billboard>

      <CameraControls makeDefault minDistance={2.2} maxDistance={6} />
    </>
  );
}

export default function OrbitPlane3D(props: OrbitPlane3DProps) {
  return (
    <div className="bg-background relative h-[390px] min-h-[340px] w-full overflow-hidden rounded-md">
      <Canvas camera={{ position: [0.35, 2.35, 4.35], fov: 42, near: 0.01, far: 100 }}>
        <Suspense fallback={null}>
          <OrbitScene {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}
