"use client";

import type { BiEllipticTransferResult } from "@packages/backend/tools/logic/bi-elliptic-transfer";
import { ToolArrowMarker } from "../../components/tool-arrow";

interface BiEllipticVisualizationProps {
  result: BiEllipticTransferResult;
}

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function scaledRadius(radiusKm: number, minRadiusKm: number, maxRadiusKm: number) {
  if (maxRadiusKm === minRadiusKm) {
    return 72;
  }

  const normalized = (radiusKm - minRadiusKm) / (maxRadiusKm - minRadiusKm);
  return 34 + Math.sqrt(Math.max(0, normalized)) * 172;
}

function ellipsePath(centerX: number, centerY: number, periapsisPx: number, apoapsisPx: number, upper: boolean) {
  const semiMajorPx = (periapsisPx + apoapsisPx) / 2;
  const semiMinorPx = Math.sqrt(periapsisPx * apoapsisPx);
  const sweep = upper ? 0 : 1;

  return `M ${centerX + periapsisPx} ${centerY} A ${semiMajorPx} ${semiMinorPx} 0 0 ${sweep} ${centerX - apoapsisPx} ${centerY}`;
}

export default function BiEllipticVisualization({ result }: BiEllipticVisualizationProps) {
  const centerX = 286;
  const centerY = 226;
  const minRadiusKm = Math.min(result.initialRadiusKm, result.finalRadiusKm);
  const maxRadiusKm = result.transferApoapsisRadiusKm;
  const initialRadiusPx = scaledRadius(result.initialRadiusKm, minRadiusKm, maxRadiusKm);
  const finalRadiusPx = scaledRadius(result.finalRadiusKm, minRadiusKm, maxRadiusKm);
  const apoapsisRadiusPx = scaledRadius(result.transferApoapsisRadiusKm, minRadiusKm, maxRadiusKm);
  const isBiEllipticBetter = result.isLowerDeltaVThanHohmann;
  const comparisonText = isBiEllipticBetter
    ? `${format(Math.abs(result.deltaVComparedWithHohmannKms) * 1000, 1)} m/s below Hohmann`
    : `${format(result.deltaVComparedWithHohmannKms * 1000, 1)} m/s above Hohmann`;

  return (
    <div className="border-border/70 min-w-0 border-t pt-5">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-foreground text-xl font-semibold">Bi-elliptic transfer geometry</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Two transfer ellipses meet at a high apoapsis, creating a three-impulse alternative to Hohmann.
          </p>
        </div>
        <p className="text-muted-foreground text-sm tabular-nums">{comparisonText}</p>
      </div>

      <svg
        aria-label="Bi-elliptic transfer orbit geometry and burn sequence"
        className="block h-[430px] w-full min-w-0"
        role="img"
        viewBox="0 0 720 430"
      >
        <defs>
          <ToolArrowMarker id="bi-elliptic-arrow" fill="var(--chart-1)" />
        </defs>

        <circle cx={centerX} cy={centerY} r="16" fill="var(--chart-3)" />
        <circle cx={centerX} cy={centerY} r={initialRadiusPx} fill="none" stroke="var(--border)" strokeWidth="1.5" />
        <circle
          cx={centerX}
          cy={centerY}
          r={finalRadiusPx}
          fill="none"
          stroke="var(--muted-foreground)"
          strokeDasharray="7 7"
          strokeWidth="1.8"
        />
        <path
          d={ellipsePath(centerX, centerY, initialRadiusPx, apoapsisRadiusPx, true)}
          fill="none"
          markerEnd="url(#bi-elliptic-arrow)"
          stroke="var(--chart-1)"
          strokeLinecap="butt"
          strokeWidth="3"
        />
        <path
          d={ellipsePath(centerX, centerY, finalRadiusPx, apoapsisRadiusPx, false)}
          fill="none"
          markerEnd="url(#bi-elliptic-arrow)"
          stroke="var(--chart-2)"
          strokeLinecap="butt"
          strokeWidth="3"
        />

        <g aria-label="burn sequence">
          <BurnPoint
            label="1"
            note={`${format(result.firstBurnDeltaVKms * 1000, 1)} m/s`}
            x={centerX + initialRadiusPx}
            y={centerY}
          />
          <BurnPoint
            label="2"
            note={`${format(result.secondBurnDeltaVKms * 1000, 1)} m/s`}
            x={centerX - apoapsisRadiusPx}
            y={centerY}
          />
          <BurnPoint
            label="3"
            note={`${format(result.thirdBurnDeltaVKms * 1000, 1)} m/s`}
            x={centerX + finalRadiusPx}
            y={centerY}
          />
        </g>

        <text x="72" y="54" className="fill-muted-foreground text-[12px]">
          first ellipse: r1 to rb
        </text>
        <text x="72" y="78" className="fill-foreground text-[17px] font-semibold">
          rb {format(result.transferApoapsisRadiusKm, 0)} km
        </text>
        <text x="456" y="54" className="fill-muted-foreground text-[12px]">
          second ellipse: rb to r2
        </text>
        <text x="456" y="78" className="fill-foreground text-[17px] font-semibold">
          r2 {format(result.finalRadiusKm, 0)} km
        </text>

        <text x="72" y="360" className="fill-muted-foreground text-[12px]">
          total burn cost
        </text>
        <text x="72" y="386" className="fill-foreground text-[18px] font-semibold">
          Δv {format(result.totalDeltaVKms, 4)} km/s
        </text>
        <text x="510" y="360" className="fill-muted-foreground text-[12px]">
          total transfer time
        </text>
        <text x="510" y="386" className="fill-foreground text-[18px] font-semibold">
          {format(result.transferTimeHours, 2)} h
        </text>
      </svg>
    </div>
  );
}

function BurnPoint({ label, note, x, y }: { label: string; note: string; x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="12" fill="var(--background)" stroke="var(--chart-4)" strokeWidth="4" />
      <text x={x} y={y + 4} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">
        {label}
      </text>
      <text x={x + 14} y={y - 16} className="fill-muted-foreground text-[12px]">
        {note}
      </text>
    </g>
  );
}
