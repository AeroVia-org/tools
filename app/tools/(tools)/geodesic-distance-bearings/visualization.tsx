"use client";

import { Suspense } from "react";
import { Billboard, CameraControls, Line, Text } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";

import type { GeodesicDistanceBearingResult } from "@packages/backend/tools/logic/geodesic-distance-bearings";

type Vector3 = [number, number, number];

const DEG_TO_RAD = Math.PI / 180;
const add = (a: Vector3, b: Vector3): Vector3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (vector: Vector3, factor: number): Vector3 => [
  vector[0] * factor,
  vector[1] * factor,
  vector[2] * factor,
];
const dot = (a: Vector3, b: Vector3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vector3, b: Vector3): Vector3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const magnitude = (vector: Vector3) => Math.sqrt(dot(vector, vector));
const normalize = (vector: Vector3): Vector3 => {
  const length = magnitude(vector);
  return length < 1e-9 ? [1, 0, 0] : scale(vector, 1 / length);
};

function toVector(latitudeDeg: number, longitudeDeg: number): Vector3 {
  const latitude = latitudeDeg * DEG_TO_RAD;
  const longitude = longitudeDeg * DEG_TO_RAD;
  return [Math.cos(latitude) * Math.cos(longitude), Math.sin(latitude), Math.cos(latitude) * Math.sin(longitude)];
}

function routeGeometry(result: GeodesicDistanceBearingResult) {
  const start = toVector(result.startLatitudeDeg, result.startLongitudeDeg);
  const end = toVector(result.endLatitudeDeg, result.endLongitudeDeg);
  const omega = Math.acos(Math.min(1, Math.max(-1, dot(start, end))));
  const normalCandidate = cross(start, end);
  const normal = magnitude(normalCandidate) < 1e-6 ? normalize(cross(start, [0, 1, 0])) : normalize(normalCandidate);
  const tangent = normalize(cross(normal, start));
  const interpolate = (fraction: number): Vector3 => {
    if (omega < 1e-8) return start;
    const denominator = Math.sin(omega);
    if (Math.abs(denominator) < 1e-8) {
      return normalize(add(scale(start, Math.cos(omega * fraction)), scale(tangent, Math.sin(omega * fraction))));
    }
    return normalize(
      add(
        scale(start, Math.sin((1 - fraction) * omega) / denominator),
        scale(end, Math.sin(fraction * omega) / denominator),
      ),
    );
  };
  const route = Array.from({ length: 65 }, (_, index) => scale(interpolate(index / 64), 1.018));
  const midpointCandidate = add(start, end);
  const midpoint = magnitude(midpointCandidate) < 1e-6 ? tangent : normalize(midpointCandidate);
  const cameraDirection = normalize(add(add(midpoint, scale(normal, 0.4)), [0, 0.12, 0]));

  return {
    start: scale(start, 1.022),
    end: scale(end, 1.022),
    route,
    cameraPosition: scale(cameraDirection, 3.55),
  };
}

function circlePoints(radius: number): Vector3[] {
  return Array.from({ length: 129 }, (_, index) => {
    const angle = (index / 128) * Math.PI * 2;
    return [radius * Math.cos(angle), 0, radius * Math.sin(angle)];
  });
}

function GeodesicScene({ result }: { result: GeodesicDistanceBearingResult }) {
  const geometry = routeGeometry(result);

  return (
    <>
      <ambientLight intensity={0.82} />
      <directionalLight position={[-3, 4, 4]} intensity={2.1} />
      <hemisphereLight intensity={0.5} color="#ffffff" groundColor="#263241" />

      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color="#347fb9" roughness={0.74} metalness={0.02} />
      </mesh>
      <Line points={circlePoints(1.012)} color="#ffffff" transparent opacity={0.34} lineWidth={1.2} />
      <Line points={geometry.route} color="#a66cff" lineWidth={5} />

      <mesh position={geometry.start}>
        <sphereGeometry args={[0.06, 24, 24]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={geometry.end}>
        <sphereGeometry args={[0.06, 24, 24]} />
        <meshStandardMaterial color="#60a5fa" emissive="#60a5fa" emissiveIntensity={0.4} />
      </mesh>
      <Billboard position={scale(geometry.start, 1.13)}>
        <Text fontSize={0.14} color="#ffffff" anchorX="center">
          A
        </Text>
      </Billboard>
      <Billboard position={scale(geometry.end, 1.13)}>
        <Text fontSize={0.14} color="#ffffff" anchorX="center">
          B
        </Text>
      </Billboard>

      <CameraControls makeDefault minDistance={2.45} maxDistance={5.2} />
    </>
  );
}

export default function GeodesicVisualization({ result }: { result: GeodesicDistanceBearingResult }) {
  const { cameraPosition } = routeGeometry(result);

  return (
    <div className="min-w-0">
      <div className="bg-background relative h-[360px] min-h-[300px] w-full overflow-hidden rounded-md">
        <Canvas camera={{ position: cameraPosition, fov: 40, near: 0.01, far: 100 }}>
          <Suspense fallback={null}>
            <GeodesicScene result={result} />
          </Suspense>
        </Canvas>
      </div>
      <p className="text-muted-foreground mt-3 text-center text-xs">
        Drag to rotate the globe and inspect the surface route.
      </p>
    </div>
  );
}
