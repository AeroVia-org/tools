"use client";

import type { ECEF, LLA } from "@packages/backend/tools/logic/coordinate-system-converter";
import { llaToEcef } from "@packages/backend/tools/logic/coordinate-system-converter";
import { CameraControls, GizmoHelper, GizmoViewport, Line, Text } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useRef } from "react";
import { useToolUnits } from "../../components/use-tool-units";

type Mode = "lla2ecef" | "ecef2lla";

interface VisualizationProps {
  mode?: Mode;
  llaData: LLA | null | undefined;
  ecefData: ECEF | null | undefined;
}

const EARTH_RADIUS_M = 6378137.0;
const WORLD_SCALE = 1 / EARTH_RADIUS_M; // Normalize Earth to radius ~1

const EQUATOR_POINTS = (() => {
  const points: Array<[number, number, number]> = [];
  const segments = 128;
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    points.push([Math.cos(t), 0, Math.sin(t)]);
  }
  return points;
})();

const PRIME_MERIDIAN_POINTS = (() => {
  const points: Array<[number, number, number]> = [];
  const segments = 128;
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    points.push([0, Math.cos(t), Math.sin(t)]);
  }
  return points;
})();

const NINETY_MERIDIAN_POINTS = (() => {
  const points: Array<[number, number, number]> = [];
  const segments = 128;
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    points.push([Math.cos(t), Math.sin(t), 0]);
  }
  return points;
})();

const LAT_30_POINTS = (() => {
  const lat = (30 * Math.PI) / 180;
  const r = Math.cos(lat);
  const y = Math.sin(lat);
  const points: Array<[number, number, number]> = [];
  const segments = 128;
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    points.push([r * Math.cos(t), y, r * Math.sin(t)]);
  }
  return points;
})();

const LAT_MINUS_30_POINTS = (() => {
  const lat = (-30 * Math.PI) / 180;
  const r = Math.cos(lat);
  const y = Math.sin(lat);
  const points: Array<[number, number, number]> = [];
  const segments = 128;
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    points.push([r * Math.cos(t), y, r * Math.sin(t)]);
  }
  return points;
})();

const LABEL_POSITIONS = (() => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const a = toRad(30);
  const labelScale = 1.06;
  const equator: [number, number, number] = [Math.cos(toRad(45)) * 1.15, 0, Math.sin(toRad(45)) * 1.15];
  const prime: [number, number, number] = [0, Math.cos(toRad(75)) * labelScale, Math.sin(toRad(75)) * labelScale];
  const ninetyE: [number, number, number] = [Math.cos(-a) * labelScale, Math.sin(-a) * labelScale, 0];
  const r30 = Math.cos(a);
  const y30 = Math.sin(a);
  const latScale = 1.04;
  const latPosPlus: [number, number, number] = [r30 * latScale, y30, 0];
  const latPosMinus: [number, number, number] = [r30 * latScale, -y30, 0];
  return { equator, prime, ninetyE, latPosPlus, latPosMinus };
})();

function Axes() {
  const length = 1.6;
  return (
    <group>
      {/* X-axis: ECEF Y (points toward 90°E on equator). Screen horizontal for longitude. */}
      <Line
        points={[
          [-length, 0, 0],
          [length, 0, 0],
        ]}
        color="#ff3653"
      />
      {/* Y-axis: North (ECEF Z) */}
      <Line
        points={[
          [0, -length, 0],
          [0, length, 0],
        ]}
        color="#0adb50"
      />
      {/* Z-axis: ECEF X (points toward 0° lon on equator) */}
      <Line
        points={[
          [0, 0, -length],
          [0, 0, length],
        ]}
        color="#2c8fdf"
      />
      {/* Axis labels */}
      <Text position={[length + 0.1, 0, 0]} fontSize={0.08} color="#ff3653" anchorX="left" anchorY="middle">
        X (90°E)
      </Text>
      <Text position={[0, length + 0.1, 0]} fontSize={0.08} color="#0adb50" anchorX="center" anchorY="bottom">
        Y (North)
      </Text>
      <Text position={[0, 0, length + 0.1]} fontSize={0.08} color="#2c8fdf" anchorX="center" anchorY="middle">
        Z (0° lon)
      </Text>
    </group>
  );
}

function Earth() {
  return (
    <mesh castShadow receiveShadow>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial color="#2E86C1" roughness={0.6} metalness={0.0} />
    </mesh>
  );
}

function PointMarker({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<{ scale: { setScalar: (scale: number) => void } } | null>(null);

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle pulsing animation
      const scale = 1 + 0.1 * Math.sin(state.clock.elapsedTime * 3);
      meshRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group>
      <mesh ref={meshRef} position={position} castShadow>
        <sphereGeometry args={[0.05, 32, 32]} />
        <meshStandardMaterial color="#FF6B35" emissive="#FF4500" emissiveIntensity={0.3} />
      </mesh>
      <Line points={[[0, 0, 0], position]} color="#FF4500" lineWidth={3} />
    </group>
  );
}

export default function Visualization({ llaData, ecefData }: Omit<VisualizationProps, "mode">) {
  const displayUnits = useToolUnits();
  const controlsRef = useRef<CameraControls | null>(null);

  let ecef: ECEF | null = null;
  if (ecefData && Number.isFinite(ecefData.x) && Number.isFinite(ecefData.y) && Number.isFinite(ecefData.z)) {
    ecef = ecefData;
  } else if (
    llaData &&
    Number.isFinite(llaData.latDeg) &&
    Number.isFinite(llaData.lonDeg) &&
    Number.isFinite(llaData.alt)
  ) {
    ecef = llaToEcef(llaData);
  }

  const worldPoint: [number, number, number] = ecef
    ? [ecef.y * WORLD_SCALE, ecef.z * WORLD_SCALE, ecef.x * WORLD_SCALE]
    : [0, 0, 0];
  const worldPointLength = Math.hypot(worldPoint[0], worldPoint[1], worldPoint[2]);
  const surfacePoint: [number, number, number] =
    worldPointLength < 1e-9
      ? [0, 0, 0]
      : [worldPoint[0] / worldPointLength, worldPoint[1] / worldPointLength, worldPoint[2] / worldPointLength];

  return (
    <div className="relative h-[420px] w-full">
      <Canvas camera={{ position: [2.5, 2.0, 2.5], fov: 50, near: 0.01, far: 100 }} shadows>
        <Suspense fallback={null}>
          {/* Lights */}
          <ambientLight intensity={0.8} />
          <directionalLight position={[5, 5, 5]} intensity={2.2} castShadow />
          <hemisphereLight intensity={0.6} color="#ffffff" groundColor="#404040" />

          {/* Scene */}
          <group rotation={[0, 0, 0]}>
            <Earth />
            <Axes />
            {/* Reference rings */}
            <Line points={EQUATOR_POINTS} color="#ffffff" transparent opacity={0.35} />
            <Text position={LABEL_POSITIONS.equator} fontSize={0.07} color="#ffffff" anchorX="center" anchorY="middle">
              Latitude 0°
            </Text>
            <Line points={PRIME_MERIDIAN_POINTS} color="#ffd7b5" transparent opacity={0.35} />
            <Text position={LABEL_POSITIONS.prime} fontSize={0.07} color="#ffd7b5" anchorX="center" anchorY="middle">
              Longitude 0°
            </Text>
            <Line points={NINETY_MERIDIAN_POINTS} color="#b5ffd7" transparent opacity={0.25} />
            <Line points={LAT_30_POINTS} color="#ffffff" transparent opacity={0.2} />
            <Line points={LAT_MINUS_30_POINTS} color="#ffffff" transparent opacity={0.2} />

            {/* Altitude line */}
            <Line points={[surfacePoint, worldPoint]} color="#FF4500" lineWidth={2} />
            <PointMarker position={worldPoint} />

            {/* Altitude label */}
            {llaData && Number.isFinite(llaData.alt) && llaData.alt > 0 && (
              <Text
                position={[worldPoint[0] + 0.08, worldPoint[1] + 0.08, worldPoint[2] + 0.08]}
                fontSize={0.08}
                color="#FF4500"
                anchorX="left"
                anchorY="middle"
              >
                {`${displayUnits.format(llaData.alt / 1000, "km", 1)}`}
              </Text>
            )}
          </group>

          {/* Controls */}
          <CameraControls ref={controlsRef} makeDefault dampingFactor={0.05} minDistance={1.2} maxDistance={8} />
          <GizmoHelper alignment="bottom-left" margin={[80, 80]}>
            <GizmoViewport axisColors={["#ff3653", "#0adb50", "#2c8fdf"]} labelColor="#ffffff" />
          </GizmoHelper>
        </Suspense>
      </Canvas>
    </div>
  );
}
