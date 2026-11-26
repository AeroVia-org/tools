"use client";

import { useToolUnits } from "../../components/use-tool-units";
import { useState } from "react";
import { OrbitalResult } from "@packages/backend/tools/logic/circular-orbit";

type DetailPoint = {
  label: string;
  x: number;
  y: number;
  rows: Array<[string, string]>;
};

interface OrbitalVisualizationProps {
  altitudeUnit: string;
  orbitalResult: OrbitalResult | null;
  height?: number;
}

function formatPeriod(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "N/A";

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);

  return days > 0
    ? `${days}d ${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
    : `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function tooltipPosition(point: DetailPoint) {
  const width = 172;
  const height = 112;
  const padding = 14;
  const left = Math.max(padding, Math.min(point.x + 14, 520 - width - padding));
  const top = Math.max(padding, Math.min(point.y + 14, 360 - height - padding));

  return { left, top, width };
}

export default function OrbitalVisualization({ orbitalResult, altitudeUnit, height = 360 }: OrbitalVisualizationProps) {
  const displayUnits = useToolUnits();
  const [activePoint, setActivePoint] = useState<DetailPoint | null>(null);

  if (!orbitalResult) {
    return (
      <div className="bg-muted/20 border-border flex min-h-[320px] items-center justify-center rounded-md border border-dashed">
        <p className="text-muted-foreground text-sm">Enter a valid orbit to preview the geometry.</p>
      </div>
    );
  }

  const centerX = 260;
  const centerY = 178;
  const orbitRadius = 132;
  const bodyRadius = Math.max(
    18,
    Math.min(112, (orbitalResult.body.radiusKm / orbitalResult.orbitalRadiusKm) * orbitRadius),
  );
  const satelliteAngle = -0.72;
  const satelliteX = centerX + orbitRadius * Math.cos(satelliteAngle);
  const satelliteY = centerY + orbitRadius * Math.sin(satelliteAngle);
  const satelliteRotationDeg = (satelliteAngle * 180) / Math.PI + 55;
  const altitudeLineStartX = centerX + bodyRadius;
  const altitudeLineEndX = centerX + orbitRadius;

  const orbitPoint: DetailPoint = {
    label: "Circular orbit",
    x: satelliteX,
    y: satelliteY,
    rows: [
      ["Altitude", `${displayUnits.format(orbitalResult.altitudeKm, "km", 2, altitudeUnit)}`],
      ["Radius", `${displayUnits.format(orbitalResult.orbitalRadiusKm, "km", 2, altitudeUnit)}`],
      ["Velocity", `${displayUnits.format(orbitalResult.velocityMs / 1000, "km/s", 3)}`],
      ["Period", formatPeriod(orbitalResult.periodS)],
    ],
  };

  const bodyPoint: DetailPoint = {
    label: orbitalResult.body.name,
    x: centerX,
    y: centerY,
    rows: [
      ["Radius", `${displayUnits.format(orbitalResult.body.radiusKm, "km", 2, altitudeUnit)}`],
      ["μ", `${orbitalResult.body.gravitationalParameterM3S2.toExponential(4)} m³/s²`],
      ["Escape here", `${displayUnits.format(orbitalResult.escapeVelocityMs / 1000, "km/s", 3)}`],
    ],
  };

  const tooltip = activePoint ? tooltipPosition(activePoint) : null;

  return (
    <div className="min-w-0 space-y-2">
      <h3 className="text-foreground text-sm font-semibold">Circular orbit geometry</h3>

      <div className="relative min-w-0">
        <svg
          viewBox="0 0 520 360"
          className="bg-background aspect-[13/9] h-auto w-full max-w-full min-w-0 rounded-md"
          style={{ maxHeight: height }}
          role="img"
          aria-label={`Circular orbit around ${orbitalResult.body.name}`}
          onMouseLeave={() => setActivePoint(null)}
        >
          <defs>
            <radialGradient id="orbital-body-gradient" cx="34%" cy="30%" r="72%">
              <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.95" />
              <stop offset="62%" stopColor="var(--chart-1)" stopOpacity="0.72" />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.42" />
            </radialGradient>
            <filter id="orbital-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="7" stdDeviation="9" floodOpacity="0.18" />
            </filter>
          </defs>

          <circle cx={centerX} cy={centerY} r={orbitRadius} fill="none" stroke="var(--chart-1)" strokeWidth="2.8" />
          <circle
            cx={centerX}
            cy={centerY}
            r={orbitRadius}
            fill="none"
            stroke="transparent"
            strokeWidth="18"
            onMouseEnter={() => setActivePoint(orbitPoint)}
            onMouseMove={() => setActivePoint(orbitPoint)}
            onClick={() => setActivePoint(orbitPoint)}
            onTouchStart={() => setActivePoint(orbitPoint)}
          />
          <circle
            cx={centerX}
            cy={centerY}
            r={bodyRadius}
            fill="url(#orbital-body-gradient)"
            filter="url(#orbital-shadow)"
            stroke="var(--background)"
            strokeWidth="2"
            onMouseEnter={() => setActivePoint(bodyPoint)}
            onMouseMove={() => setActivePoint(bodyPoint)}
            onClick={() => setActivePoint(bodyPoint)}
            onTouchStart={() => setActivePoint(bodyPoint)}
          />
          <g
            transform={`translate(${satelliteX} ${satelliteY}) rotate(${satelliteRotationDeg})`}
            aria-label="spacecraft"
            onMouseEnter={() => setActivePoint(orbitPoint)}
            onMouseMove={() => setActivePoint(orbitPoint)}
            onClick={() => setActivePoint(orbitPoint)}
            onTouchStart={() => setActivePoint(orbitPoint)}
          >
            <rect x="-12" y="-6" width="24" height="12" rx="3" className="fill-primary" />
            <rect x="-32" y="-4.5" width="16" height="9" rx="2" className="fill-muted-foreground/45" />
            <rect x="16" y="-4.5" width="16" height="9" rx="2" className="fill-muted-foreground/45" />
            <circle cx="0" cy="0" r="18" fill="transparent" />
          </g>

          <line
            x1={altitudeLineStartX}
            y1={centerY}
            x2={altitudeLineEndX}
            y2={centerY}
            stroke="var(--muted-foreground)"
            strokeOpacity="0.55"
            strokeWidth="1.5"
            strokeDasharray="4 5"
          />
          <text x={centerX} y={centerY + 5} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">
            {orbitalResult.body.name}
          </text>
          <text
            x={centerX + (bodyRadius + orbitRadius) / 2}
            y={centerY - 10}
            textAnchor="middle"
            className="fill-muted-foreground text-[11px]"
          >
            h
          </text>
          <text x={satelliteX + 15} y={satelliteY - 13} className="fill-foreground text-[12px] font-medium">
            spacecraft
          </text>
        </svg>

        {activePoint && tooltip && (
          <div
            className="border-border bg-card text-card-foreground pointer-events-none absolute z-20 rounded-md border px-3 py-2 text-xs shadow-lg"
            style={{ left: `${tooltip.left}px`, top: `${tooltip.top}px`, width: `${tooltip.width}px` }}
          >
            <p className="border-border border-b pb-1 font-semibold">{activePoint.label}</p>
            <div className="mt-1 space-y-1">
              {activePoint.rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="text-right font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <p className="text-muted-foreground text-center text-xs">Hover or tap the orbit or body for local values.</p>
    </div>
  );
}
