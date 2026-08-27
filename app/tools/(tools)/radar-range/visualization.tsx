"use client";

import type { RadarRangeResult } from "@packages/backend/tools/logic/radar-range";
import type { InputUnits } from "./page";

interface VisualizationProps {
  results: RadarRangeResult | null;
  displayRangeValue: string | undefined;
  displayUnit: InputUnits["range"] | undefined;
}

const MIN_SCALE_M = 1_000;
const MAX_SCALE_M = 1_000_000;

const formatSi = (value: number, unit: string, digits = 2) =>
  `${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value)} ${unit}`;

const formatRange = (rangeM: number) => {
  if (rangeM >= 1_000_000) return formatSi(rangeM / 1_000_000, "Mm");
  if (rangeM >= 1_000) return formatSi(rangeM / 1_000, "km");
  return formatSi(rangeM, "m", 0);
};

const scaleRadius = (rangeM: number) => {
  const minLog = Math.log10(MIN_SCALE_M);
  const maxLog = Math.log10(MAX_SCALE_M);
  const clampedLog = Math.min(maxLog, Math.max(minLog, Math.log10(rangeM)));
  return 48 + ((clampedLog - minLog) / (maxLog - minLog)) * 126;
};

export default function RadarRangeVisualization({ results, displayRangeValue, displayUnit }: VisualizationProps) {
  if (!results) {
    return (
      <div className="flex min-h-[340px] items-center justify-center text-center">
        <p className="text-muted-foreground text-sm">Enter radar parameters to see the detection range.</p>
      </div>
    );
  }

  const radius = scaleRadius(results.maxRangeM);
  const targetAngle = -42 * (Math.PI / 180);
  const targetRadius = radius * 0.78;
  const targetX = 240 + Math.cos(targetAngle) * targetRadius;
  const targetY = 190 + Math.sin(targetAngle) * targetRadius;
  const displayedRange =
    displayRangeValue && displayUnit ? `${displayRangeValue} ${displayUnit}` : formatRange(results.maxRangeM);

  return (
    <div className="min-w-0">
      <svg
        aria-label="Radar detection range sketch"
        className="block h-[340px] w-full"
        role="img"
        viewBox="0 0 520 380"
      >
        <defs>
          <radialGradient id="radar-range-fill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.18" />
            <stop offset="72%" stopColor="var(--primary)" stopOpacity="0.08" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
          </radialGradient>
        </defs>

        {[48, 90, 132, 174].map((ringRadius) => (
          <circle
            key={ringRadius}
            cx="240"
            cy="190"
            r={ringRadius}
            className="stroke-border fill-none"
            strokeDasharray="4 7"
            strokeWidth="1.5"
          />
        ))}

        <circle cx="240" cy="190" r={radius} fill="url(#radar-range-fill)" className="stroke-primary" strokeWidth="3" />
        <line x1="240" y1="190" x2={targetX} y2={targetY} className="stroke-primary/70" strokeDasharray="5 6" />
        <circle cx="240" cy="190" r="17" className="fill-primary stroke-primary" strokeWidth="2" />
        <path d="M 240 178 L 251 205 L 229 205 Z" className="fill-primary-foreground" />

        <path
          d={`M ${targetX} ${targetY - 13} L ${targetX - 13} ${targetY + 12} L ${targetX + 13} ${targetY + 12} Z`}
          className="fill-destructive"
        />

        <text x="240" y="226" textAnchor="middle" className="fill-foreground text-[13px] font-semibold">
          Radar
        </text>
        <text x={targetX} y={targetY + 34} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">
          Target
        </text>
        <text x="240" y="32" textAnchor="middle" className="fill-foreground text-[18px] font-semibold">
          Rmax {displayedRange}
        </text>

        <g className="fill-muted-foreground text-[11px]">
          <text x="294" y="186">
            1 km
          </text>
          <text x="336" y="186">
            10 km
          </text>
          <text x="378" y="186">
            100 km
          </text>
          <text x="420" y="186">
            1000 km
          </text>
        </g>
      </svg>
    </div>
  );
}
