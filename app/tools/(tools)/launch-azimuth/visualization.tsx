"use client";

import { Suspense } from "react";
import { Billboard, CameraControls, Line, Text } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";

import type { LaunchAzimuthCalculatorResult } from "@packages/backend/tools/logic/launch-azimuth";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const DEG_TO_RAD = Math.PI / 180;
const SEGMENTS = 144;

function circlePoints(radius: number): Array<[number, number, number]> {
  return Array.from({ length: SEGMENTS + 1 }, (_, index) => {
    const angle = (index / SEGMENTS) * Math.PI * 2;
    return [radius * Math.cos(angle), 0, radius * Math.sin(angle)];
  });
}

function orbitPoints(radius: number, inclinationDeg: number): Array<[number, number, number]> {
  const inclination = inclinationDeg * DEG_TO_RAD;
  return Array.from({ length: SEGMENTS + 1 }, (_, index) => {
    const angle = (index / SEGMENTS) * Math.PI * 2;
    return [
      radius * Math.cos(angle),
      radius * Math.sin(angle) * Math.sin(inclination),
      radius * Math.sin(angle) * Math.cos(inclination),
    ];
  });
}

function LaunchGlobeScene({ result }: { result: LaunchAzimuthCalculatorResult }) {
  const latitude = result.launchLatitudeDeg * DEG_TO_RAD;
  const longitude = 32 * DEG_TO_RAD;
  const site: [number, number, number] = [
    1.03 * Math.cos(latitude) * Math.cos(longitude),
    1.03 * Math.sin(latitude),
    1.03 * Math.cos(latitude) * Math.sin(longitude),
  ];
  const targetOrbit = orbitPoints(1.28, result.targetInclinationDeg);
  const equator = circlePoints(1.035);
  const orbitColor = result.isReachable ? "#9b6cff" : "#d04a55";

  return (
    <>
      <ambientLight intensity={0.82} />
      <directionalLight position={[-3, 4, 4]} intensity={2.2} />
      <hemisphereLight intensity={0.5} color="#ffffff" groundColor="#263241" />

      <mesh scale={[1.04, 1, 1.04]}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color="#347fb9" roughness={0.72} metalness={0.02} />
      </mesh>
      <Line points={equator} color="#ffffff" transparent opacity={0.42} lineWidth={1.4} />
      <Line
        points={[
          [0, -1.3, 0],
          [0, 1.3, 0],
        ]}
        color="#b8c4d4"
        dashed
        dashSize={0.08}
        gapSize={0.06}
        transparent
        opacity={0.65}
      />
      <Line points={targetOrbit} color={orbitColor} lineWidth={4} />
      <Line points={[[0, 0, 0], site]} color="#65a9ff" lineWidth={2} transparent opacity={0.75} />

      <mesh position={site}>
        <sphereGeometry args={[0.065, 24, 24]} />
        <meshStandardMaterial color="#65a9ff" emissive="#65a9ff" emissiveIntensity={0.45} />
      </mesh>
      <Billboard position={[site[0] * 1.12, site[1] * 1.12 + 0.16, site[2] * 1.12]}>
        <Text fontSize={0.11} color="#2563eb" anchorX="center" outlineColor="#ffffff" outlineWidth={0.008}>
          Launch Site
        </Text>
      </Billboard>
      <Billboard position={[-0.72, 0.82, 0.24]}>
        <Text fontSize={0.11} color={orbitColor} anchorX="center" outlineColor="#ffffff" outlineWidth={0.008}>
          Target Orbital Plane
        </Text>
      </Billboard>

      <CameraControls makeDefault minDistance={2.4} maxDistance={5.2} />
    </>
  );
}

export default function LaunchAzimuthCalculatorVisualization({ result }: { result: LaunchAzimuthCalculatorResult }) {
  const azimuth = (result.launchAzimuthDeg ?? 0) * DEG_TO_RAD;
  const compass = { x: 330, y: 122 };
  const vectorLength = 96;
  const northBranch = {
    x: compass.x + Math.cos(azimuth) * vectorLength,
    y: compass.y - Math.sin(azimuth) * vectorLength,
  };
  const southBranch = {
    x: compass.x + Math.cos(azimuth) * vectorLength,
    y: compass.y + Math.sin(azimuth) * vectorLength,
  };

  return (
    <div className="grid min-w-0 gap-5">
      <div className="bg-background relative h-[320px] min-h-[280px] w-full overflow-hidden rounded-md">
        <Canvas camera={{ position: [0.45, 2.1, 3.8], fov: 42, near: 0.01, far: 100 }}>
          <Suspense fallback={null}>
            <LaunchGlobeScene result={result} />
          </Suspense>
        </Canvas>
      </div>
      <p className="text-muted-foreground text-center text-xs">
        Drag to rotate the globe and inspect the orbital plane.
      </p>

      <svg
        aria-label="Local east-north launch azimuth with northward and southward branches"
        className="block aspect-[660/250] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 660 250"
      >
        <defs>
          <ToolArrowMarker id="launch-local-arrow" className="fill-primary" />
          <ToolArrowMarker id="launch-branch-arrow" className="fill-secondary" />
        </defs>
        <ToolArrowLine
          fromX={132}
          fromY={compass.y}
          toX={530}
          toY={compass.y}
          markerId="launch-local-arrow"
          className="stroke-primary"
          strokeWidth="3"
        />
        <line x1={compass.x} x2={compass.x} y1="222" y2="24" className="stroke-border" strokeWidth="2.5" />
        <text x="540" y={compass.y + 5} className="fill-primary text-[13px] font-semibold">
          East
        </text>
        <text x={compass.x + 10} y="30" className="fill-muted-foreground text-[12px]">
          North
        </text>
        <text x={compass.x + 10} y="226" className="fill-muted-foreground text-[12px]">
          South
        </text>

        {result.isReachable ? (
          <>
            <ToolArrowLine
              fromX={compass.x}
              fromY={compass.y}
              toX={northBranch.x}
              toY={northBranch.y}
              markerId="launch-branch-arrow"
              className="stroke-secondary fill-none"
              strokeWidth="4"
            />
            <path
              d={`M ${compass.x} ${compass.y} L ${southBranch.x} ${southBranch.y}`}
              className="stroke-secondary/50 fill-none"
              strokeDasharray="6 7"
              strokeLinecap="round"
              strokeWidth="3"
            />
            <path
              d={`M ${compass.x + 42} ${compass.y} A 42 42 0 0 0 ${compass.x + Math.cos(azimuth) * 42} ${
                compass.y - Math.sin(azimuth) * 42
              }`}
              className="stroke-foreground fill-none"
              strokeWidth="2"
            />
            <text x={compass.x + 82} y={compass.y - 22} className="fill-secondary text-[13px] font-semibold">
              Azimuth
            </text>
          </>
        ) : (
          <text x={compass.x} y="66" className="fill-destructive text-[13px] font-semibold" textAnchor="middle">
            Inclination Is Below the Latitude Floor
          </text>
        )}
      </svg>
    </div>
  );
}
