"use client";

import { useState, type PointerEvent } from "react";

import type { AtmosphericAttenuationResult } from "@packages/backend/tools/logic/atmospheric-attenuation";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, XAxis, YAxis } from "recharts";

interface AtmosphericAttenuationVisualizationProps {
  result: AtmosphericAttenuationResult;
}

type LossTerm = {
  label: string;
  value: number;
  detail: string;
  fill: string;
};

type HoveredPath = {
  x: number;
  y: number;
  alignRight: boolean;
};

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const chartConfig = {
  loss: {
    label: "Loss",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

function LossTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    payload?: LossTerm;
  }>;
}) {
  if (!active || !payload?.length || !payload[0]?.payload) {
    return null;
  }

  const term = payload[0].payload;

  return (
    <div className="border-border/70 bg-background min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">{term.label}</p>
      <p className="text-foreground mt-1 font-mono text-sm font-semibold tabular-nums">{format(term.value)} dB</p>
      <p className="text-muted-foreground mt-1">{term.detail}</p>
    </div>
  );
}

export function AtmosphericAttenuationVisualization({ result }: AtmosphericAttenuationVisualizationProps) {
  const [hoveredPath, setHoveredPath] = useState<HoveredPath | null>(null);
  const losses: LossTerm[] = [
    {
      label: "Oxygen",
      value: result.oxygenLossDb,
      detail: "dry-air absorption along the slant path",
      fill: "var(--chart-1)",
    },
    {
      label: "Water vapor",
      value: result.waterVaporLossDb,
      detail: "water-vapor absorption along the slant path",
      fill: "var(--chart-2)",
    },
    {
      label: "Rain",
      value: result.rainLossDb,
      detail: "rain fade over the effective path",
      fill: "var(--chart-3)",
    },
    {
      label: "Cloud/fog",
      value: result.cloudFogLossDb,
      detail: "liquid-water attenuation over the effective path",
      fill: "var(--chart-4)",
    },
    {
      label: "Misc.",
      value: result.miscellaneousLossDb,
      detail: "fixed implementation or margin loss",
      fill: "var(--chart-5)",
    },
  ];
  const elevationRad = (result.elevationAngleDeg * Math.PI) / 180;
  const groundX = 150;
  const groundY = 286;
  const pathLength = 318;
  const exitDistance = 232;
  const satelliteX = groundX + pathLength * Math.cos(elevationRad);
  const satelliteY = groundY - pathLength * Math.sin(elevationRad);
  const exitX = groundX + exitDistance * Math.cos(elevationRad);
  const exitY = groundY - exitDistance * Math.sin(elevationRad);
  const angleGuideX = groundX + 148;
  const angleGuideY = groundY - 20;
  const angleGuideLength = 58;

  const handlePathPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();

    setHoveredPath({
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
      alignRight: event.clientX - bounds.left > bounds.width * 0.6,
    });
  };

  return (
    <div>
      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.12fr)_minmax(340px,0.88fr)]">
        <div className="min-w-0">
          <div
            className="relative h-[400px] overflow-hidden"
            onPointerMove={handlePathPointerMove}
            onPointerLeave={() => setHoveredPath(null)}
          >
            <svg
              viewBox="0 0 640 380"
              className="absolute inset-0 h-full w-full"
              role="img"
              aria-label="Atmospheric attenuation slant path"
            >
              <path d="M 44 298 C 182 270 390 270 596 298 L 596 344 L 44 344 Z" className="fill-primary/10" />
              <path
                d="M 44 238 C 190 208 420 208 596 238 L 596 298 C 390 270 182 270 44 298 Z"
                className="fill-secondary/10"
              />
              <path
                d="M 44 162 C 190 134 428 134 596 162 L 596 238 C 420 208 190 208 44 238 Z"
                className="fill-accent/10"
              />
              <line
                x1="44"
                y1="298"
                x2="596"
                y2="298"
                className="stroke-border"
                strokeDasharray="7 7"
                strokeWidth="2"
              />
              <line
                x1={groundX}
                y1={groundY}
                x2={exitX}
                y2={exitY}
                className="stroke-primary"
                strokeLinecap="round"
                strokeWidth="8"
              />
              <line
                x1={exitX}
                y1={exitY}
                x2={satelliteX}
                y2={satelliteY}
                className="stroke-primary/35"
                strokeLinecap="round"
                strokeWidth="5"
              />
              <g transform={`translate(${groundX} ${groundY})`}>
                <path d="M -24 9 H 24" className="stroke-primary" strokeLinecap="round" strokeWidth="4" />
                <path d="M 0 9 V -18" className="stroke-primary" strokeLinecap="round" strokeWidth="4" />
                <path d="M -24 -18 C -6 -32 18 -28 30 -8" className="stroke-primary fill-none" strokeWidth="4" />
                <circle cx="0" cy="-18" r="4" className="fill-primary" />
              </g>
              <g transform={`translate(${satelliteX} ${satelliteY}) rotate(45)`}>
                <rect x="-17" y="-8" width="34" height="16" rx="3" className="fill-primary" />
                <rect x="-42" y="-6" width="22" height="12" rx="2" className="fill-muted-foreground/45" />
                <rect x="20" y="-6" width="22" height="12" rx="2" className="fill-muted-foreground/45" />
              </g>
              <path
                d={`M ${angleGuideX} ${angleGuideY} H ${angleGuideX + angleGuideLength} M ${angleGuideX} ${angleGuideY} L ${angleGuideX + angleGuideLength * Math.cos(elevationRad)} ${angleGuideY - angleGuideLength * Math.sin(elevationRad)}`}
                className="stroke-muted-foreground fill-none"
                strokeDasharray="4 4"
                strokeWidth="2"
              />
              <text x="58" y="178" className="fill-muted-foreground text-[12px]">
                gas absorption
              </text>
              <text x="58" y="258" className="fill-muted-foreground text-[12px]">
                rain, cloud, water vapor
              </text>
              <text x={groundX - 60} y={groundY + 42} className="fill-foreground text-[12px] font-semibold">
                ground terminal
              </text>
              <text
                x={Math.min(540, satelliteX + 16)}
                y={Math.max(28, satelliteY - 18)}
                className="fill-foreground text-[12px] font-semibold"
              >
                spacecraft
              </text>
              <text x={angleGuideX + 66} y={angleGuideY - 6} className="fill-muted-foreground text-[12px]">
                {format(result.elevationAngleDeg, 1)} deg elevation
              </text>
            </svg>

            {hoveredPath && (
              <div
                className="border-border/70 bg-background pointer-events-none absolute z-20 min-w-52 rounded-md border px-3 py-2 text-xs shadow-lg"
                role="status"
                style={{
                  left: hoveredPath.x,
                  top: hoveredPath.y,
                  transform: hoveredPath.alignRight ? "translate(-100%, 14px)" : "translate(12px, 14px)",
                }}
              >
                <p className="text-foreground font-semibold">Slant RF path</p>
                <p className="text-muted-foreground mt-1">
                  Elevation{" "}
                  <span className="text-foreground font-medium">{format(result.elevationAngleDeg, 1)} deg</span>
                </p>
                <p className="text-muted-foreground">
                  Geometric path <span className="text-foreground font-medium">{format(result.pathLengthKm)} km</span>
                </p>
                <p className="text-muted-foreground">
                  Effective path{" "}
                  <span className="text-foreground font-medium">{format(result.effectivePathLengthKm)} km</span>
                </p>
                <p className="text-foreground mt-1 font-mono text-sm font-semibold tabular-nums">
                  {format(result.totalAttenuationDb)} dB total loss
                </p>
              </div>
            )}
          </div>
          <p className="text-muted-foreground mt-2 text-center text-xs">
            Hover the slant path to inspect path geometry and total atmospheric loss.
          </p>

          <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <span className="text-muted-foreground text-xs">Geometric path</span>
              <p className="text-foreground font-semibold">{format(result.pathLengthKm)} km</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Effective path</span>
              <p className="text-foreground font-semibold">{format(result.effectivePathLengthKm)} km</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Power after atmosphere</span>
              <p className="text-foreground font-semibold">{format(result.powerTransmissionPercent, 2)}%</p>
            </div>
          </div>
        </div>

        <div className="2xl:border-border/70 min-w-0 overflow-hidden 2xl:border-l 2xl:pl-6">
          <div className="mb-3 text-sm">
            <p className="text-foreground font-semibold">Component attenuation</p>
            <p className="text-muted-foreground mt-1">dB contribution by source</p>
          </div>

          <ChartContainer
            config={chartConfig}
            className="[aspect-ratio:auto] h-[340px] max-w-full min-w-0 overflow-hidden"
          >
            <BarChart
              accessibilityLayer
              data={losses}
              layout="vertical"
              margin={{ top: 12, right: 8, bottom: 16, left: 6 }}
            >
              <CartesianGrid horizontal={false} />
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                tickFormatter={(value) => `${format(Number(value), 1)}`}
              />
              <YAxis dataKey="label" type="category" tickLine={false} axisLine={false} width={78} tickMargin={8} />
              <ChartTooltip
                allowEscapeViewBox={{ x: true, y: true }}
                content={<LossTooltip />}
                cursor={{ fill: "var(--muted)" }}
                isAnimationActive={false}
                wrapperStyle={{ outline: "none", zIndex: 20 }}
              />
              <ReferenceLine x={result.totalAttenuationDb} stroke="var(--border)" strokeDasharray="4 4" />
              <Bar dataKey="value" name="Loss" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                {losses.map((term) => (
                  <Cell key={term.label} fill={term.fill} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>

          <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2 2xl:grid-cols-1">
            <div>
              <span className="text-muted-foreground text-xs">Gas subtotal</span>
              <p className="text-foreground font-semibold">{format(result.gaseousLossDb)} dB</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Weather subtotal</span>
              <p className="text-foreground font-semibold">{format(result.precipitationLossDb)} dB</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
