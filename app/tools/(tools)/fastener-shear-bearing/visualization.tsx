"use client";

import { useRef, useState } from "react";
import type { FastenerShearBearingResult } from "@packages/backend/tools/logic/fastener-shear-bearing";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@packages/ui/components/ui/chart";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis, YAxis } from "recharts";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const stressChartConfig = {
  stress: {
    label: "Calculated stress",
    color: "var(--chart-1)",
  },
  allowable: {
    label: "Allowable stress",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

function LoadPathDiagram({ result }: { result: FastenerShearBearingResult }) {
  const [activeRegion, setActiveRegion] = useState<"load" | "bearing" | "shear" | null>(null);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doubleShear = result.jointMode === "double-shear";
  const visibleFasteners = Math.min(result.fastenerCount, 5);
  const fastenerSpan = visibleFasteners === 1 ? 0 : Math.min(220, (visibleFasteners - 1) * 52);
  const fastenerStartX = 212 - fastenerSpan / 2;
  const spacing = visibleFasteners === 1 ? 0 : fastenerSpan / (visibleFasteners - 1);
  const fastenerPositions = Array.from({ length: visibleFasteners }, (_, index) => fastenerStartX + index * spacing);
  const topPlateY = doubleShear ? 46 : 86;
  const centerPlateY = doubleShear ? 126 : 96;
  const bottomPlateY = doubleShear ? 206 : 166;
  const fastenerTop = doubleShear ? 66 : 86;
  const plateX = 66;
  const plateWidth = 292;
  const plateRightX = plateX + plateWidth;
  const loadScale = clamp(Math.log10(Math.max(result.appliedLoadN, 1) / 1000 + 1) / 2.4, 0.25, 1);
  const loadArrowHeadLength = 12 + loadScale * 8;
  const loadArrowTailLength = 34 + loadScale * 18;
  const loadStrokeWidth = 4 + loadScale * 2;
  const leftLoadTipX = plateX;
  const leftLoadBaseX = leftLoadTipX - loadArrowHeadLength;
  const rightLoadTipX = plateRightX;
  const rightLoadBaseX = rightLoadTipX + loadArrowHeadLength;
  const regionCopy =
    activeRegion === "load"
      ? {
          label: "Load path",
          value: `${format(result.appliedLoadN / 1000, 2)} kN total`,
          detail: `${format(result.appliedLoadN / result.fastenerCount / 1000, 2)} kN per fastener before shear-plane sharing.`,
        }
      : activeRegion === "bearing"
        ? {
            label: "Bearing contact",
            value: `${format(result.bearingStressMpa, 1)} MPa`,
            detail: "Projected shank area carries the compressive contact stress in the plate.",
          }
        : activeRegion === "shear"
          ? {
              label: "Shear planes",
              value: `${result.shearPlanesPerFastener} per fastener`,
              detail: `${format(result.shearStressMpa, 1)} MPa across the active fastener shear area.`,
            }
          : {
              label: "Joint load path",
              value: result.controllingMode === "bearing" ? "Bearing controls" : "Shear controls",
              detail: "Inspect the load arrows, bearing contact, or shear planes.",
            };

  const setTouchRegion = (region: "load" | "bearing" | "shear") => {
    setActiveRegion(region);
    if (touchTimer.current) clearTimeout(touchTimer.current);
    touchTimer.current = setTimeout(() => setActiveRegion(null), 1600);
  };

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2 text-sm">
        <p className="text-foreground font-semibold">
          {result.fastenerCount} fastener{result.fastenerCount === 1 ? "" : "s"} in{" "}
          {doubleShear ? "double shear" : "single shear"}
        </p>
        <p className="text-muted-foreground text-sm">{format(result.appliedLoadN / 1000, 2)} kN joint load</p>
      </div>

      <svg
        viewBox={doubleShear ? "0 20 430 270" : "0 44 430 220"}
        className="block aspect-[430/270] h-auto w-full max-w-full min-w-0"
        role="img"
        aria-label="Fastener joint load path with bearing contact and shear planes"
      >
        {doubleShear && (
          <rect
            x={plateX}
            y={topPlateY}
            width={plateWidth}
            height="40"
            rx="6"
            className="fill-background stroke-border"
            strokeWidth="2"
          />
        )}
        <rect
          x={plateX}
          y={centerPlateY}
          width={plateWidth}
          height="44"
          rx="6"
          className="fill-background stroke-border"
          strokeWidth="2"
        />
        <rect
          x={plateX}
          y={bottomPlateY}
          width={plateWidth}
          height="40"
          rx="6"
          className="fill-background stroke-border"
          strokeWidth="2"
        />

        <line
          x1={leftLoadBaseX - loadArrowTailLength}
          y1={centerPlateY + 22}
          x2={leftLoadBaseX}
          y2={centerPlateY + 22}
          className="stroke-primary"
          strokeLinecap="round"
          strokeWidth={loadStrokeWidth}
        />
        <path
          d={`M ${leftLoadTipX} ${centerPlateY + 22} L ${leftLoadBaseX} ${centerPlateY + 12} L ${leftLoadBaseX} ${centerPlateY + 32} Z`}
          className="fill-primary"
        />
        <line
          x1={rightLoadBaseX + loadArrowTailLength}
          y1={bottomPlateY + 20}
          x2={rightLoadBaseX}
          y2={bottomPlateY + 20}
          className="stroke-primary"
          strokeLinecap="round"
          strokeWidth={loadStrokeWidth}
        />
        <path
          d={`M ${rightLoadTipX} ${bottomPlateY + 20} L ${rightLoadBaseX} ${bottomPlateY + 10} L ${rightLoadBaseX} ${bottomPlateY + 30} Z`}
          className="fill-primary"
        />
        {fastenerPositions.map((x, index) => (
          <g key={x}>
            <rect
              x={x - 9}
              y={fastenerTop}
              width="18"
              height={bottomPlateY + 52 - fastenerTop}
              rx="9"
              className="fill-primary/20 stroke-primary"
              strokeWidth="2.5"
            />
            <circle cx={x} cy={centerPlateY + 22} r="16" className="fill-primary/25 stroke-primary" strokeWidth="2.5" />
            <path
              d={`M ${x - 22} ${centerPlateY - 2} H ${x + 22}`}
              className="stroke-destructive"
              strokeLinecap="round"
              strokeWidth="4"
            />
            <path
              d={`M ${x - 22} ${bottomPlateY + 40} H ${x + 22}`}
              className="stroke-destructive"
              strokeLinecap="round"
              strokeWidth="4"
            />
            {doubleShear && (
              <path
                d={`M ${x - 22} ${topPlateY + 40} H ${x + 22}`}
                className="stroke-destructive"
                strokeLinecap="round"
                strokeWidth="4"
              />
            )}
            {index === fastenerPositions.length - 1 && result.fastenerCount > fastenerPositions.length && (
              <text x={x + 26} y={centerPlateY + 27} className="fill-muted-foreground text-[13px]">
                +{result.fastenerCount - fastenerPositions.length}
              </text>
            )}
          </g>
        ))}

        {fastenerPositions.map((x) => (
          <path
            key={`bearing-${x}`}
            d={`M ${x - 20} ${centerPlateY + 8} H ${x + 20}`}
            className="stroke-secondary"
            strokeLinecap="round"
            strokeWidth="5"
          />
        ))}
        <rect
          x={fastenerStartX - 36}
          y={fastenerTop - 8}
          width={fastenerSpan + 72}
          height={bottomPlateY + 70 - fastenerTop}
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("shear")}
          onPointerDown={() => setTouchRegion("shear")}
          onPointerEnter={() => setActiveRegion("shear")}
          onPointerLeave={() => setActiveRegion(null)}
        />
        <rect
          x={fastenerStartX - 36}
          y={centerPlateY}
          width={fastenerSpan + 72}
          height="58"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("bearing")}
          onPointerDown={() => setTouchRegion("bearing")}
          onPointerEnter={() => setActiveRegion("bearing")}
          onPointerLeave={() => setActiveRegion(null)}
        />
        <rect
          x="0"
          y={centerPlateY - 6}
          width={plateX}
          height="66"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("load")}
          onPointerDown={() => setTouchRegion("load")}
          onPointerEnter={() => setActiveRegion("load")}
          onPointerLeave={() => setActiveRegion(null)}
        />
        <rect
          x={plateRightX}
          y={bottomPlateY - 8}
          width={430 - plateRightX}
          height="58"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("load")}
          onPointerDown={() => setTouchRegion("load")}
          onPointerEnter={() => setActiveRegion("load")}
          onPointerLeave={() => setActiveRegion(null)}
        />
      </svg>

      <div className="border-border/70 flex min-w-0 flex-col gap-1 border-t pt-4 text-sm">
        <p className="text-foreground font-semibold">{regionCopy.label}</p>
        <p className="text-foreground tabular-nums">{regionCopy.value}</p>
        <p className="text-muted-foreground text-xs leading-relaxed">{regionCopy.detail}</p>
      </div>

      <div className="flex min-w-0 flex-wrap gap-x-5 gap-y-2 text-xs">
        <span className="text-muted-foreground">
          <span className="bg-primary mr-2 inline-block h-0.5 w-5 align-middle" />
          Load path
        </span>
        <span className="text-muted-foreground">
          <span className="bg-secondary mr-2 inline-block h-0.5 w-5 align-middle" />
          Bearing contact
        </span>
        <span className="text-muted-foreground">
          <span className="bg-destructive mr-2 inline-block h-0.5 w-5 align-middle" />
          Shear plane{result.shearPlanesPerFastener > 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
}

function StressComparison({ result }: { result: FastenerShearBearingResult }) {
  const chartData = [
    {
      mode: "Shear",
      stress: result.shearStressMpa,
      allowable: result.shearAllowableMpa,
      stressLabel: `${format(result.shearStressMpa, 1)} MPa`,
      allowableLabel: `${format(result.shearAllowableMpa, 0)} MPa`,
      fill: result.controllingMode === "shear" ? "var(--color-stress)" : "var(--chart-3)",
    },
    {
      mode: "Bearing",
      stress: result.bearingStressMpa,
      allowable: result.bearingAllowableMpa,
      stressLabel: `${format(result.bearingStressMpa, 1)} MPa`,
      allowableLabel: `${format(result.bearingAllowableMpa, 0)} MPa`,
      fill: result.controllingMode === "bearing" ? "var(--color-stress)" : "var(--chart-3)",
    },
  ];
  const maxStress = Math.max(
    result.shearStressMpa,
    result.bearingStressMpa,
    result.shearAllowableMpa,
    result.bearingAllowableMpa,
  );
  const domainMax = Math.ceil((maxStress * 1.18) / 25) * 25;

  return (
    <div className="border-border/70 flex min-w-0 flex-col gap-3 border-t pt-5">
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2 text-sm">
        <p className="text-foreground font-semibold">Calculated stress versus allowable</p>
        <p className="text-muted-foreground text-sm">Lower bar is the limit for each mode</p>
      </div>

      <ChartContainer config={stressChartConfig} className="h-[250px] w-full max-w-full min-w-0">
        <BarChart
          accessibilityLayer
          data={chartData}
          layout="vertical"
          margin={{ top: 14, right: 58, bottom: 24, left: 4 }}
        >
          <CartesianGrid horizontal={false} strokeDasharray="3 5" />
          <XAxis
            type="number"
            domain={[0, domainMax]}
            tickFormatter={(value) => `${Number(value)} MPa`}
            tickLine={false}
          />
          <YAxis dataKey="mode" type="category" width={70} tickLine={false} axisLine={false} />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent formatter={(value, name) => [`${format(Number(value), 2)} MPa`, name]} />}
          />
          <Bar dataKey="stress" name="Calculated stress" radius={6} barSize={18}>
            {chartData.map((entry) => (
              <Cell key={`stress-${entry.mode}`} fill={entry.fill} />
            ))}
            <LabelList dataKey="stressLabel" position="right" className="fill-foreground" fontSize={12} />
          </Bar>
          <Bar dataKey="allowable" name="Allowable stress" fill="var(--color-allowable)" radius={6} barSize={18}>
            <LabelList dataKey="allowableLabel" position="right" className="fill-muted-foreground" fontSize={12} />
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  );
}

export default function Visualization({ result }: { result: FastenerShearBearingResult }) {
  const loadPerFastener = result.appliedLoadN / result.fastenerCount;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <LoadPathDiagram result={result} />
      <StressComparison result={result} />

      <div className="border-border/70 grid min-w-0 gap-4 border-t pt-5 text-sm sm:grid-cols-3">
        <div className="min-w-0">
          <p className="text-muted-foreground">Load per fastener</p>
          <p className="text-foreground mt-1 font-semibold break-words">{format(loadPerFastener / 1000, 2)} kN</p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground">Total shear area</p>
          <p className="text-foreground mt-1 font-semibold break-words">
            {format(result.totalShearAreaM2 * 1e6, 2)} mm2
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground">Projected bearing area</p>
          <p className="text-foreground mt-1 font-semibold break-words">{format(result.bearingAreaM2 * 1e6, 2)} mm2</p>
        </div>
      </div>
    </div>
  );
}
