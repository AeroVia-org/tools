"use client";

import { useRef, useState } from "react";
import type { PressureVesselStressResult } from "@packages/backend/tools/logic/pressure-vessel-stress";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@packages/ui/components/ui/chart";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const stressChartConfig = {
  stress: {
    label: "Membrane stress",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type ActiveRegion = "pressure" | "hoop" | "axial";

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
  y1,
  x2,
  y2,
  className,
  strokeWidth = 4,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  className: string;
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
      <line x1={x1} x2={lineX2} y1={y1} y2={lineY2} strokeLinecap="round" strokeWidth={strokeWidth} />
      <path d={arrowHeadPath(x1, y1, x2, y2, strokeWidth)} />
    </g>
  );
}

function VesselDiagram({ result }: { result: PressureVesselStressResult }) {
  const [activeRegion, setActiveRegion] = useState<ActiveRegion | null>(null);
  const touchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cylinder = result.shape === "cylinder";
  const axialLabel = cylinder ? "Longitudinal stress" : "Meridional stress";
  const activeData = activeRegion
    ? {
        pressure: {
          x: 282,
          y: 176,
          title: "Internal pressure",
          lines: [`${format(result.internalPressureMpa, 2)} MPa`, "normal load on the shell wall"],
        },
        hoop: {
          x: 334,
          y: 92,
          title: "Hoop stress",
          lines: [`${format(result.hoopStressMpa, 1)} MPa`, "circumferential membrane stress"],
        },
        axial: {
          x: 132,
          y: 52,
          title: axialLabel,
          lines: [`${format(result.longitudinalStressMpa, 1)} MPa`, "membrane stress along the shell path"],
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
        <p className="text-foreground font-semibold capitalize">{result.shape} shell stress directions</p>
        <p className="text-muted-foreground text-sm">{format(result.internalPressureMpa, 2)} MPa internal pressure</p>
      </div>

      <svg
        viewBox="0 0 520 320"
        className="block aspect-[520/320] h-auto w-full max-w-full min-w-0"
        role="img"
        aria-label="Pressure vessel membrane stress directions"
      >
        {cylinder ? (
          <>
            <ellipse cx="132" cy="162" rx="44" ry="76" className="fill-background/70 stroke-border" strokeWidth="2" />
            <rect x="132" y="86" width="250" height="152" className="fill-background stroke-border" strokeWidth="2" />
            <path d="M 132 86 H 382" className="stroke-border" strokeWidth="2" />
            <path d="M 132 238 H 382" className="stroke-border" strokeWidth="2" />
            <ellipse cx="382" cy="162" rx="44" ry="76" className="fill-background stroke-border" strokeWidth="2" />
            <g {...interactiveProps("hoop")} opacity={isActive("hoop") ? 1 : 0.35}>
              <ellipse cx="382" cy="162" rx="32" ry="58" className="stroke-primary fill-none" strokeWidth="5" />
              <ellipse cx="382" cy="162" rx="44" ry="78" className="fill-transparent" />
            </g>

            <g {...interactiveProps("axial")} opacity={isActive("axial") ? 1 : 0.35}>
              <Arrow x1={170} y1={70} x2={338} y2={70} className="stroke-secondary fill-secondary" strokeWidth={4.5} />
              <Arrow
                x1={338}
                y1={254}
                x2={170}
                y2={254}
                className="stroke-secondary fill-secondary"
                strokeWidth={4.5}
              />
              <rect x="150" y="44" width="208" height="236" className="fill-transparent" />
            </g>

            <g {...interactiveProps("pressure")} opacity={isActive("pressure") ? 1 : 0.35}>
              <Arrow x1={238} y1={162} x2={238} y2={116} className="stroke-destructive fill-destructive" />
              <Arrow x1={238} y1={162} x2={300} y2={162} className="stroke-destructive fill-destructive" />
              <circle cx="238" cy="162" r="70" className="fill-transparent" />
            </g>
          </>
        ) : (
          <>
            <circle cx="260" cy="160" r="92" className="fill-background stroke-border" strokeWidth="2" />
            <g {...interactiveProps("hoop")} opacity={isActive("hoop") ? 1 : 0.35}>
              <path
                d="M 178 160 C 206 195 314 195 342 160"
                className="stroke-primary fill-none"
                strokeLinecap="round"
                strokeWidth="5"
              />
              <ellipse cx="260" cy="178" rx="88" ry="40" className="fill-transparent" />
            </g>
            <g {...interactiveProps("axial")} opacity={isActive("axial") ? 1 : 0.35}>
              <path
                d="M 260 70 C 204 104 204 216 260 250"
                className="stroke-secondary fill-none"
                strokeLinecap="round"
                strokeWidth="5"
              />
              <ellipse cx="238" cy="160" rx="58" ry="96" className="fill-transparent" />
            </g>

            <g {...interactiveProps("pressure")} opacity={isActive("pressure") ? 1 : 0.35}>
              <Arrow x1={260} y1={160} x2={260} y2={104} className="stroke-destructive fill-destructive" />
              <Arrow x1={260} y1={160} x2={316} y2={160} className="stroke-destructive fill-destructive" />
              <circle cx="260" cy="160" r="70" className="fill-transparent" />
            </g>
          </>
        )}

        <text x={cylinder ? 250 : 330} y={cylinder ? 190 : 184} className="fill-destructive text-[13px] font-semibold">
          pressure
        </text>
        <text x="40" y="292" className="fill-muted-foreground text-[12px]">
          Hover or tap pressure and membrane stress paths.
        </text>
        {activeData && (
          <SvgTooltip x={activeData.x} y={activeData.y} title={activeData.title} lines={activeData.lines} />
        )}
      </svg>
    </div>
  );
}

function SvgTooltip({ x, y, title, lines }: { x: number; y: number; title: string; lines: string[] }) {
  const width = 190;
  const height = 52 + lines.length * 18;
  const tooltipX = clamp(x, 14, 520 - width - 14);
  const tooltipY = clamp(y, 14, 320 - height - 14);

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

function StressChart({ result }: { result: PressureVesselStressResult }) {
  const chartData = [
    {
      mode: "Hoop",
      stress: result.hoopStressMpa,
      label: `${format(result.hoopStressMpa, 1)} MPa`,
    },
    {
      mode: result.shape === "sphere" ? "Meridional" : "Longitudinal",
      stress: result.longitudinalStressMpa,
      label: `${format(result.longitudinalStressMpa, 1)} MPa`,
    },
  ];
  const maxStress = Math.max(result.hoopStressMpa, result.longitudinalStressMpa);
  const domainMax = Math.ceil((maxStress * 1.2) / 25) * 25;

  return (
    <div className="border-border/70 min-w-0 border-t pt-5">
      <div className="mb-2 flex min-w-0 flex-wrap items-baseline justify-between gap-2 text-sm">
        <p className="text-foreground font-semibold">Membrane stress by direction</p>
        <p className="text-muted-foreground text-sm">Maximum {format(result.maximumMembraneStressMpa, 1)} MPa</p>
      </div>

      <ChartContainer config={stressChartConfig} className="h-[230px] w-full max-w-full min-w-0">
        <BarChart
          accessibilityLayer
          data={chartData}
          layout="vertical"
          margin={{ top: 16, right: 58, bottom: 24, left: 10 }}
        >
          <CartesianGrid horizontal={false} strokeDasharray="3 5" />
          <XAxis
            type="number"
            domain={[0, domainMax]}
            tickFormatter={(value) => `${Number(value)} MPa`}
            tickLine={false}
          />
          <YAxis dataKey="mode" type="category" width={92} tickLine={false} axisLine={false} />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent formatter={(value) => [`${format(Number(value), 2)} MPa`, "Stress"]} />}
          />
          <Bar dataKey="stress" name="Membrane stress" fill="var(--color-stress)" radius={6} barSize={26}>
            <LabelList dataKey="label" position="right" className="fill-foreground" fontSize={12} />
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  );
}

export default function Visualization({ result }: { result: PressureVesselStressResult }) {
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <VesselDiagram result={result} />
      <StressChart result={result} />

      <div className="border-border/70 grid min-w-0 gap-4 border-t pt-5 text-sm sm:grid-cols-2">
        <div className="min-w-0">
          <p className="text-muted-foreground">Mean radius</p>
          <p className="text-foreground mt-1 font-semibold break-words">{format(result.radiusM, 3)} m</p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground">Wall thickness</p>
          <p className="text-foreground mt-1 font-semibold break-words">{format(result.wallThicknessM * 1000, 2)} mm</p>
        </div>
      </div>
    </div>
  );
}
