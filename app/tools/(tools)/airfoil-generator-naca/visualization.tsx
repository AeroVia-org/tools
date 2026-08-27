"use client";

import type { NacaAirfoilResult } from "@packages/backend/tools/logic/airfoil-generator-naca";

interface NacaAirfoilVisualizationProps {
  result: NacaAirfoilResult;
}

export function NacaAirfoilVisualization({ result }: NacaAirfoilVisualizationProps) {
  const width = 720;
  const height = 180;
  const marginX = 20;
  const marginY = 18;
  const roundSvg = (value: number) => Number(value.toFixed(4));
  const geometryPoints = result.points.flatMap((point) => [
    { x: point.upperX, y: point.upperY },
    { x: point.lowerX, y: point.lowerY },
    { x: point.x, y: point.camberY },
  ]);
  const minX = Math.min(...geometryPoints.map((point) => point.x));
  const maxX = Math.max(...geometryPoints.map((point) => point.x));
  const minY = Math.min(...geometryPoints.map((point) => point.y));
  const maxY = Math.max(...geometryPoints.map((point) => point.y));
  const xRange = Math.max(maxX - minX, 0.01);
  const yRange = Math.max(maxY - minY, 0.01);
  const xScale = (width - marginX * 2) / xRange;
  const verticalScale = Math.min(xScale * 1.35, (height - marginY * 2) / yRange);
  const centerY = height / 2 + ((maxY + minY) / 2) * verticalScale;
  const xToSvg = (x: number) => roundSvg(marginX + (x - minX) * xScale);
  const yToSvg = (y: number) => roundSvg(centerY - y * verticalScale);
  const upper = result.points.map((point) => `${xToSvg(point.upperX)},${yToSvg(point.upperY)}`).join(" ");
  const lower = [...result.points]
    .reverse()
    .map((point) => `${xToSvg(point.lowerX)},${yToSvg(point.lowerY)}`)
    .join(" ");
  const camber = result.points.map((point) => `${xToSvg(point.x)},${yToSvg(point.camberY)}`).join(" ");
  const chordY = yToSvg(0);

  return (
    <svg
      aria-label="NACA airfoil geometry visualization"
      className="h-[180px] w-full"
      role="img"
      viewBox={`0 0 ${width} ${height}`}
    >
      <line x1={xToSvg(0)} y1={chordY} x2={xToSvg(1)} y2={chordY} className="stroke-border" strokeDasharray="8 8" />
      <polygon
        points={`${upper} ${lower}`}
        className="fill-primary/15 stroke-primary"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <polyline points={camber} className="stroke-secondary fill-none" strokeDasharray="7 7" strokeWidth="3" />
    </svg>
  );
}
