"use client";

import { useRef, useState } from "react";
import type { TorsionResult } from "@packages/backend/tools/logic/torsion";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, XAxis, YAxis } from "recharts";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const stressChartConfig = {
  stress: {
    label: "Shear stress",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

type StressChartPoint = {
  radiusPercent: number;
  stress: number;
};

type StressTooltipPayload = Array<{
  payload?: StressChartPoint;
}>;

function StressTooltip({ active, payload }: { active?: boolean; payload?: StressTooltipPayload }) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div className="border-border/70 bg-background pointer-events-none min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">Radius {format(point.radiusPercent, 1)}%</p>
      <p className="text-foreground mt-1 font-mono text-sm font-semibold tabular-nums">{format(point.stress, 3)} MPa</p>
      <p className="text-muted-foreground mt-1">shear stress at this radius</p>
    </div>
  );
}

type ActiveRegion = "torque" | "twist" | "outer-fiber";

function arrowHeadPath(x1: number, y1: number, x2: number, y2: number, strokeWidth: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.max(Math.hypot(dx, dy), 1);
  const unitX = dx / length;
  const unitY = dy / length;
  const headLength = clamp(strokeWidth * 3, 10, Math.max(10, length * 0.34));
  const halfWidth = headLength * 0.46;
  const baseX = x2 - unitX * headLength;
  const baseY = y2 - unitY * headLength;
  const normalX = -unitY;
  const normalY = unitX;

  return `M ${x2} ${y2} L ${baseX + normalX * halfWidth} ${baseY + normalY * halfWidth} L ${
    baseX - normalX * halfWidth
  } ${baseY - normalY * halfWidth} Z`;
}

function Arrow({
  x1,
  x2,
  y1,
  y2,
  className = "stroke-secondary fill-secondary",
  strokeWidth = 4,
}: {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  className?: string;
  strokeWidth?: number;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.max(Math.hypot(dx, dy), 1);
  const headLength = clamp(strokeWidth * 3, 10, Math.max(10, length * 0.34));
  const lineX2 = x2 - (dx / length) * headLength;
  const lineY2 = y2 - (dy / length) * headLength;

  return (
    <g className={className}>
      <line x1={x1} y1={y1} x2={lineX2} y2={lineY2} strokeLinecap="round" strokeWidth={strokeWidth} />
      <path d={arrowHeadPath(x1, y1, x2, y2, strokeWidth)} />
    </g>
  );
}

function ShaftDiagram({ result }: { result: TorsionResult }) {
  const [activeRegion, setActiveRegion] = useState<ActiveRegion | null>(null);
  const touchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const twistOffset = Math.min(34, Math.max(10, Math.abs(result.angleOfTwistDeg) * 12));
  const sectionLabel = result.sectionType === "hollow-circular" ? "Hollow circular shaft" : "Solid circular shaft";
  const activeData = activeRegion
    ? {
        torque: {
          x: 184,
          y: 40,
          title: "Torque couple",
          lines: [`${format(result.torqueNm, 1)} N m`, "equal and opposite end moment"],
        },
        twist: {
          x: 206,
          y: 110,
          title: "Twist response",
          lines: [
            `${format(result.angleOfTwistDeg, 4)} deg`,
            `${format(result.torsionalStiffnessNmPerRad, 1)} N m/rad`,
          ],
        },
        "outer-fiber": {
          x: 398,
          y: 92,
          title: "Outer fiber",
          lines: [`${format(result.maxShearStressMpa, 3)} MPa`, "maximum shear stress radius"],
        },
      }[activeRegion]
    : null;

  const setActive = (region: ActiveRegion) => {
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
    setActiveRegion(region);
  };

  const holdActive = (region: ActiveRegion) => {
    setActive(region);
    touchTimerRef.current = setTimeout(() => setActiveRegion(null), 2200);
  };

  const clearActive = () => {
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
    setActiveRegion(null);
  };

  const interactiveProps = (region: ActiveRegion) => ({
    className: "cursor-pointer outline-none",
    onBlur: clearActive,
    onFocus: () => setActive(region),
    onPointerDown: () => holdActive(region),
    onPointerEnter: () => setActive(region),
    onPointerLeave: clearActive,
    role: "button",
    tabIndex: 0,
  });

  const isActive = (region: ActiveRegion) => activeRegion === null || activeRegion === region;

  return (
    <div className="grid min-w-0 gap-3">
      <div className="mb-3 flex min-w-0 flex-wrap items-baseline justify-between gap-2 text-sm">
        <p className="text-foreground font-semibold">{sectionLabel}</p>
        <p className="text-muted-foreground text-sm">
          T = {format(result.torqueNm, 1)} N m, L = {format(result.lengthM, 2)} m
        </p>
      </div>

      <svg
        viewBox="0 0 560 240"
        className="block aspect-[560/240] h-auto w-full max-w-full min-w-0"
        role="img"
        aria-label="Circular shaft torsion diagram"
      >
        <defs>
          <linearGradient id="torsion-shaft-fill" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stopColor="var(--background)" stopOpacity="0.7" />
            <stop offset="55%" stopColor="var(--chart-1)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--background)" stopOpacity="0.75" />
          </linearGradient>
        </defs>

        <ellipse cx="112" cy="132" rx="30" ry="62" className="fill-background stroke-border" strokeWidth="2" />
        {result.sectionType === "hollow-circular" && (
          <ellipse cx="112" cy="132" rx="13" ry="30" className="fill-card stroke-border" strokeWidth="2" />
        )}
        <rect
          x="112"
          y="70"
          width="280"
          height="124"
          fill="url(#torsion-shaft-fill)"
          className="stroke-border"
          strokeWidth="2"
        />
        <ellipse cx="392" cy="132" rx="30" ry="62" className="fill-background stroke-border" strokeWidth="2" />
        <g {...interactiveProps("outer-fiber")} opacity={isActive("outer-fiber") ? 1 : 0.35}>
          <ellipse cx="392" cy="132" rx="22" ry="48" className="stroke-primary fill-none" strokeWidth="5" />
          <ellipse cx="392" cy="132" rx="36" ry="68" className="fill-transparent" />
        </g>
        {result.sectionType === "hollow-circular" && (
          <ellipse cx="392" cy="132" rx="10" ry="24" className="fill-card stroke-border" strokeWidth="2" />
        )}

        <g {...interactiveProps("twist")} opacity={isActive("twist") ? 1 : 0.35}>
          <path
            d={`M 142 92 C 206 ${92 - twistOffset} 308 ${92 + twistOffset} 372 92`}
            className="stroke-primary fill-none"
            strokeLinecap="round"
            strokeWidth="4"
          />
          <path
            d={`M 142 172 C 206 ${172 + twistOffset} 308 ${172 - twistOffset} 372 172`}
            className="stroke-primary/60 fill-none"
            strokeLinecap="round"
            strokeWidth="4"
          />
          <rect x="126" y="80" width="268" height="112" className="fill-transparent" />
        </g>
        <g {...interactiveProps("torque")} opacity={isActive("torque") ? 1 : 0.35}>
          <Arrow x1={170} x2={320} y1={48} y2={48} strokeWidth={4.5} />
          <Arrow x1={320} x2={170} y1={216} y2={216} strokeWidth={4.5} />
          <text x="245" y="34" textAnchor="middle" className="fill-secondary text-[12px] font-semibold">
            torque couple
          </text>
          <rect x="146" y="20" width="198" height="220" className="fill-transparent" />
        </g>
        {activeData && (
          <SvgTooltip x={activeData.x} y={activeData.y} title={activeData.title} lines={activeData.lines} />
        )}
      </svg>

      <p className="text-muted-foreground text-xs">Hover or tap the torque couple, twist lines, or outer fiber.</p>

      <div className="border-border/70 grid min-w-0 gap-4 border-t pt-5 text-sm sm:grid-cols-3">
        <div className="min-w-0">
          <p className="text-muted-foreground">Outer radius</p>
          <p className="text-foreground mt-1 font-semibold break-words">{format(result.outerRadiusM * 1000, 1)} mm</p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground">Twist shown</p>
          <p className="text-foreground mt-1 font-semibold break-words">{format(result.angleOfTwistDeg, 4)} deg</p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground">Stress trend</p>
          <p className="text-foreground mt-1 font-semibold break-words">linear with radius</p>
        </div>
      </div>
    </div>
  );
}

function SvgTooltip({ x, y, title, lines }: { x: number; y: number; title: string; lines: string[] }) {
  const width = 188;
  const height = 52 + lines.length * 18;
  const tooltipX = clamp(x, 14, 560 - width - 14);
  const tooltipY = clamp(y, 14, 240 - height - 14);

  return (
    <g transform={`translate(${tooltipX} ${tooltipY})`} pointerEvents="none">
      <rect width={width} height={height} rx="8" className="fill-background stroke-border" strokeWidth="1.5" />
      <text x="14" y="24" className="fill-foreground text-[13px] font-semibold">
        {title}
      </text>
      {lines.map((line, index) => (
        <text key={line} x="14" y={48 + index * 18} className="fill-muted-foreground text-[12px]">
          {line}
        </text>
      ))}
    </g>
  );
}

function StressChart({ result }: { result: TorsionResult }) {
  const chartData: StressChartPoint[] = result.shearStressSamples.map((sample) => ({
    radiusPercent: sample.radiusRatio * 100,
    stress: sample.stressMpa,
  }));
  const maxStress = Math.max(result.maxShearStressMpa, 1e-9);
  const yMax = Math.ceil((maxStress * 1.18) / 5) * 5;
  const innerPercent =
    result.sectionType === "hollow-circular" ? (result.innerDiameterM / result.outerDiameterM) * 100 : 0;

  return (
    <div className="border-border/70 min-w-0 border-t pt-5">
      <div className="mb-2 flex min-w-0 flex-wrap items-baseline justify-between gap-2 text-sm">
        <p className="text-foreground font-semibold">Shear stress versus radius</p>
        <p className="text-muted-foreground text-sm">outer fiber: {format(result.maxShearStressMpa, 2)} MPa</p>
      </div>

      <div className="relative min-w-0">
        <ChartContainer config={stressChartConfig} className="h-[250px] w-full max-w-full min-w-0">
          <LineChart accessibilityLayer data={chartData} margin={{ top: 18, right: 24, bottom: 28, left: 0 }}>
            <CartesianGrid strokeDasharray="3 5" />
            <XAxis
              dataKey="radiusPercent"
              domain={[innerPercent, 100]}
              tickFormatter={(value) => `${Number(value).toFixed(0)}%`}
              tickLine={false}
              type="number"
            />
            <YAxis
              domain={[0, yMax]}
              tickFormatter={(value) => `${Number(value).toFixed(0)} MPa`}
              tickLine={false}
              width={64}
            />
            <ChartTooltip
              content={<StressTooltip />}
              cursor={{ stroke: "var(--border)", strokeDasharray: "4 4", strokeWidth: 1 }}
              isAnimationActive={false}
            />
            <Line
              activeDot={{ r: 6, stroke: "var(--background)", strokeWidth: 2 }}
              dataKey="stress"
              dot={{ r: 3, stroke: "var(--background)", strokeWidth: 1 }}
              isAnimationActive={false}
              name="Shear stress"
              stroke="var(--color-stress)"
              strokeLinecap="round"
              strokeWidth={3}
              type="linear"
            />
            <ReferenceDot
              x={100}
              y={result.maxShearStressMpa}
              fill="var(--color-stress)"
              r={4}
              stroke="var(--background)"
              strokeWidth={2}
            />
          </LineChart>
        </ChartContainer>
      </div>
    </div>
  );
}

export default function Visualization({ result }: { result: TorsionResult }) {
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <ShaftDiagram result={result} />
      <StressChart result={result} />
    </div>
  );
}
