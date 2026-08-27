"use client";

import type { ReactNode } from "react";
import type { SphereFlowResult } from "@packages/backend/tools/logic/sphere-flow";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";
import { ToolArrowMarker } from "../../components/tool-arrow";

interface SphereFlowVisualizationProps {
  result: SphereFlowResult;
  dragCoefficientTable: Array<{ reynolds: number; dragCoefficient: number }>;
  showPressureDistribution: boolean;
  showStreamlines: boolean;
}

const dragChartConfig = {
  dragCoefficient: {
    label: "CD",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const pressureChartConfig = {
  pressureCoefficient: {
    label: "Cp",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function log10(value: number) {
  return Math.log10(Math.max(value, 1e-9));
}

function format(value: number, digits = 2) {
  if (Math.abs(value) >= 10000 || Math.abs(value) < 0.001) {
    return value.toExponential(digits);
  }
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

function formatReynoldsFromLog(value: number) {
  const reynolds = 10 ** value;
  if (reynolds >= 1000) return reynolds.toExponential(1);
  return format(reynolds, reynolds < 1 ? 1 : 0);
}

function TooltipShell({ label, color, children }: { label: string; color: string; children: ReactNode }) {
  return (
    <div className="border-border/50 bg-background min-w-36 rounded-lg border px-3 py-2 text-xs shadow-xl">
      <p className="text-foreground font-medium">{label}</p>
      <div className="mt-2 flex items-center gap-2">
        <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: color }} />
        <div className="text-muted-foreground grid gap-0.5">{children}</div>
      </div>
    </div>
  );
}

function DragTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: { reynolds: number; dragCoefficient: number } }>;
}) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <TooltipShell
      label={`Re ${format(point.reynolds, point.reynolds < 1 ? 2 : 0)}`}
      color="var(--color-dragCoefficient)"
    >
      <span>CD {format(point.dragCoefficient, 4)}</span>
      <span>smooth-sphere correlation</span>
    </TooltipShell>
  );
}

function PressureTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: { angle: number; pressureCoefficient: number } }>;
}) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <TooltipShell label={`Surface angle ${format(point.angle, 0)}°`} color="var(--color-pressureCoefficient)">
      <span>Cp {format(point.pressureCoefficient, 3)}</span>
      <span>relative surface pressure</span>
    </TooltipShell>
  );
}

function SphereDiagram({ result, showStreamlines }: { result: SphereFlowResult; showStreamlines: boolean }) {
  const wakeLength = clamp(result.wakeLength / 0.8, 0.18, 1);
  const boundaryLayer = clamp(result.boundaryLayerThickness / 0.02, 0.08, 0.8);
  const separationRadians = (result.separationAngle * Math.PI) / 180;
  const separationTop = {
    x: 252 - Math.cos(separationRadians) * 74,
    y: 190 - Math.sin(separationRadians) * 74,
  };
  const separationBottom = {
    x: 252 - Math.cos(separationRadians) * 74,
    y: 190 + Math.sin(separationRadians) * 74,
  };

  return (
    <svg
      aria-label="Flow around sphere visualization"
      className="block h-[300px] w-full max-w-full min-w-0"
      role="img"
      viewBox="46 48 590 272"
    >
      <defs>
        <linearGradient id="sphere-wake" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" className="[stop-color:hsl(var(--secondary))]" stopOpacity="0.45" />
          <stop offset="100%" className="[stop-color:hsl(var(--accent))]" stopOpacity="0.04" />
        </linearGradient>
        <ToolArrowMarker id="sphere-flow-arrow" size="compact" className="fill-primary" />
      </defs>

      {showStreamlines &&
        [-84, -52, -22, 22, 52, 84].map((offset) => (
          <path
            key={offset}
            d={`M58 ${190 + offset} C134 ${184 + offset} 164 ${142 + offset * 0.72} 238 ${
              126 + offset * 0.35
            } C326 ${112 + offset * 0.2} 408 ${146 + offset * 0.6} 606 ${136 + offset}`}
            className="stroke-primary/50 fill-none"
            markerEnd="url(#sphere-flow-arrow)"
            strokeLinecap="round"
            strokeWidth="2"
          />
        ))}

      <ellipse
        cx={336 + wakeLength * 134}
        cy="190"
        rx={80 + wakeLength * 138}
        ry={42 + wakeLength * 38}
        fill="url(#sphere-wake)"
      />
      <circle cx="252" cy="190" r="74" className="fill-card stroke-foreground" strokeWidth="2" />
      <circle
        cx="252"
        cy="190"
        r={74 + boundaryLayer * 18}
        className="stroke-secondary/70 fill-none"
        strokeDasharray="6 7"
        strokeWidth="3"
      />
      <line
        x1={separationTop.x}
        y1={separationTop.y}
        x2={separationTop.x + 90}
        y2={separationTop.y - 28}
        className="stroke-destructive"
        strokeDasharray="5 5"
        strokeWidth="2"
      />
      <line
        x1={separationBottom.x}
        y1={separationBottom.y}
        x2={separationBottom.x + 90}
        y2={separationBottom.y + 28}
        className="stroke-destructive"
        strokeDasharray="5 5"
        strokeWidth="2"
      />
      <text x="92" y="62" className="fill-foreground text-[16px] font-semibold">
        Reynolds Number {result.reynoldsNumber.toLocaleString(undefined, { maximumFractionDigits: 0 })}
      </text>
      <text x="372" y="86" className="fill-muted-foreground text-[16px] font-semibold">
        Wake Length {result.wakeLength.toFixed(3)} m
      </text>
      <text x="344" y="304" className="fill-muted-foreground text-[16px] font-semibold">
        Separation Angle {result.separationAngle.toFixed(1)}°
      </text>
    </svg>
  );
}

function DragChart({
  result,
  dragCoefficientTable,
}: {
  result: SphereFlowResult;
  dragCoefficientTable: SphereFlowVisualizationProps["dragCoefficientTable"];
}) {
  const data = dragCoefficientTable.map((point) => ({
    logReynolds: Number(log10(point.reynolds).toFixed(4)),
    reynolds: point.reynolds,
    dragCoefficient: Number(point.dragCoefficient.toFixed(5)),
  }));
  const currentLogRe = clamp(log10(result.reynoldsNumber), -1, 6);

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-foreground text-sm font-semibold">Drag coefficient versus Reynolds number</h4>
        <p className="text-muted-foreground text-sm">current CD {format(result.dragCoefficient, 4)}</p>
      </div>
      <ChartContainer
        initialDimension={{ width: 280, height: 260 }}
        config={dragChartConfig}
        className="h-[260px] w-full max-w-full min-w-0"
      >
        <LineChart accessibilityLayer data={data} margin={{ top: 16, right: 18, bottom: 30, left: 4 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="logReynolds"
            type="number"
            domain={[-1, 6]}
            tickLine={false}
            axisLine={false}
            tickFormatter={formatReynoldsFromLog}
            label={{ value: "Reynolds number", position: "insideBottom", offset: -12 }}
          />
          <YAxis
            dataKey="dragCoefficient"
            type="number"
            domain={["dataMin", "dataMax"]}
            scale="log"
            tickLine={false}
            axisLine={false}
            width={42}
            tickFormatter={(value) => format(Number(value), 2)}
          />
          <ChartTooltip
            cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
            content={<DragTooltip />}
            wrapperStyle={{ zIndex: 20 }}
          />
          <ReferenceLine x={currentLogRe} stroke="var(--foreground)" strokeDasharray="4 5" strokeOpacity={0.45} />
          <ReferenceDot
            x={currentLogRe}
            y={result.dragCoefficient}
            r={5}
            fill="var(--background)"
            stroke="var(--color-dragCoefficient)"
            strokeWidth={2.5}
          />
          <Line
            type="monotone"
            dataKey="dragCoefficient"
            name="CD"
            stroke="var(--color-dragCoefficient)"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
}

function PressureChart({ result }: { result: SphereFlowResult }) {
  const data = result.pressureCoefficient
    .filter((_, angle) => angle % 3 === 0)
    .map((pressureCoefficient, index) => ({
      angle: index * 3,
      pressureCoefficient: Number(pressureCoefficient.toFixed(4)),
    }));

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-foreground text-sm font-semibold">Surface pressure coefficient</h4>
        <p className="text-muted-foreground text-sm">0° stagnation to 180° rear face</p>
      </div>
      <ChartContainer
        initialDimension={{ width: 280, height: 240 }}
        config={pressureChartConfig}
        className="h-[240px] w-full max-w-full min-w-0"
      >
        <LineChart accessibilityLayer data={data} margin={{ top: 16, right: 18, bottom: 30, left: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="angle"
            type="number"
            domain={[0, 180]}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}°`}
            label={{ value: "Surface angle", position: "insideBottom", offset: -12 }}
          />
          <YAxis
            dataKey="pressureCoefficient"
            tickLine={false}
            axisLine={false}
            width={38}
            tickFormatter={(value) => format(Number(value), 1)}
          />
          <ChartTooltip
            cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
            content={<PressureTooltip />}
            wrapperStyle={{ zIndex: 20 }}
          />
          <Line
            type="monotone"
            dataKey="pressureCoefficient"
            name="Cp"
            stroke="var(--color-pressureCoefficient)"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
}

export function SphereFlowVisualization({
  result,
  dragCoefficientTable,
  showPressureDistribution,
  showStreamlines,
}: SphereFlowVisualizationProps) {
  return (
    <div className="grid min-w-0 gap-6">
      <SphereDiagram result={result} showStreamlines={showStreamlines} />

      <div className="grid min-w-0 gap-6 xl:grid-cols-2">
        <DragChart result={result} dragCoefficientTable={dragCoefficientTable} />
        {showPressureDistribution && <PressureChart result={result} />}
      </div>
    </div>
  );
}
