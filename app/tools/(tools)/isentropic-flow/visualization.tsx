"use client";

import type { IsentropicFlowResult } from "@packages/backend/tools/logic/isentropic-flow";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";
import { ToolArrowMarker } from "../../components/tool-arrow";

interface IsentropicFlowVisualizationProps {
  result: IsentropicFlowResult;
  table: IsentropicFlowResult[];
}

const propertyChartConfig = {
  pressureRatio: {
    label: "p/p0",
    color: "var(--chart-1)",
  },
  temperatureRatio: {
    label: "T/T0",
    color: "var(--chart-2)",
  },
  densityRatio: {
    label: "rho/rho0",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

type PropertyChartDatum = {
  mach: number;
  pressureRatio: number;
  temperatureRatio: number;
  densityRatio: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function format(value: number, digits = 3) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

function NozzleDiagram({ result }: { result: IsentropicFlowResult }) {
  const centerY = 188;
  const inletX = 82;
  const throatX = 302;
  const exitX = 636;
  const inletHalfHeight = 78;
  const throatHalfHeight = 30;
  const normalizedAreaRatio = result.areaRatio ?? 4.5;
  const exitHalfHeight = 56 + clamp((normalizedAreaRatio - 1) / 3.5, 0, 1) * 64;
  const topWall = `M ${inletX} ${centerY - inletHalfHeight} C 164 ${centerY - inletHalfHeight} 220 ${
    centerY - throatHalfHeight
  } ${throatX} ${centerY - throatHalfHeight} C 424 ${centerY - throatHalfHeight} 510 ${
    centerY - exitHalfHeight
  } ${exitX} ${centerY - exitHalfHeight}`;
  const bottomWall = `M ${inletX} ${centerY + inletHalfHeight} C 164 ${centerY + inletHalfHeight} 220 ${
    centerY + throatHalfHeight
  } ${throatX} ${centerY + throatHalfHeight} C 424 ${centerY + throatHalfHeight} 510 ${
    centerY + exitHalfHeight
  } ${exitX} ${centerY + exitHalfHeight}`;
  const flowFractions = [-0.56, -0.24, 0.24, 0.56];
  const machAngle = result.machAngle === null ? 90 : clamp(result.machAngle, 12, 90);
  const machAngleRad = (machAngle * Math.PI) / 180;
  const machWaveStartX = 506;
  const machWaveLimit = Math.max(20, exitHalfHeight - 18);
  const machWaveLength = Math.max(10, Math.min(104, machWaveLimit / Math.max(Math.tan(machAngleRad), 0.08)));
  const machLineDrop = Math.min(machWaveLimit, machWaveLength * Math.tan(machAngleRad));

  return (
    <svg
      aria-label="Symmetric converging-diverging nozzle with isentropic flow"
      className="h-[290px] w-full"
      role="img"
      viewBox="0 0 720 380"
    >
      <defs>
        <ToolArrowMarker id="isentropic-flow-arrow" size="compact" className="fill-primary" />
      </defs>

      <path d={topWall} className="stroke-foreground fill-none" strokeLinecap="round" strokeWidth="3" />
      <path d={bottomWall} className="stroke-foreground fill-none" strokeLinecap="round" strokeWidth="3" />

      {flowFractions.map((fraction) => {
        const inletOffset = fraction * inletHalfHeight * 0.64;
        const throatOffset = fraction * throatHalfHeight * 0.72;
        const exitOffset = fraction * exitHalfHeight * 0.72;
        return (
          <path
            key={fraction}
            d={`M 118 ${centerY + inletOffset} C 205 ${centerY + inletOffset * 0.72} 270 ${
              centerY + throatOffset
            } ${throatX + 18} ${centerY + throatOffset} C 430 ${centerY + throatOffset} 520 ${
              centerY + exitOffset * 0.86
            } 612 ${centerY + exitOffset}`}
            className="stroke-primary"
            fill="none"
            markerEnd="url(#isentropic-flow-arrow)"
            strokeLinecap="round"
            strokeWidth="2.4"
          />
        );
      })}

      <line
        x1={throatX}
        y1={centerY - throatHalfHeight - 34}
        x2={throatX}
        y2={centerY + throatHalfHeight + 34}
        className="stroke-foreground"
        strokeDasharray="5 6"
        strokeWidth="2"
      />
      <text
        x={throatX}
        y={centerY - throatHalfHeight - 48}
        textAnchor="middle"
        className="fill-foreground text-[18px] font-semibold"
      >
        Throat A*
      </text>
      <text x="92" y="326" className="fill-muted-foreground text-[18px]">
        Reservoir / Low Mach
      </text>
      <text x="500" y="326" className="fill-muted-foreground text-[18px]">
        Expanded Stream
      </text>
      <text x="348" y="292" textAnchor="middle" className="fill-primary text-[18px] font-semibold">
        M {format(result.mach, 3)}
      </text>

      {result.mach >= 1 && (
        <g aria-label="Mach angle">
          <line
            x1={machWaveStartX}
            y1={centerY}
            x2={machWaveStartX + machWaveLength}
            y2={centerY - machLineDrop}
            className="stroke-secondary"
            strokeDasharray="6 6"
            strokeLinecap="round"
            strokeWidth="2.25"
          />
          <line
            x1={machWaveStartX}
            y1={centerY}
            x2={machWaveStartX + machWaveLength}
            y2={centerY + machLineDrop}
            className="stroke-secondary"
            strokeDasharray="6 6"
            strokeLinecap="round"
            strokeWidth="2.25"
          />
          <text
            x={machWaveStartX + 20}
            y={centerY - machLineDrop - 14}
            className="fill-secondary text-[18px] font-semibold"
          >
            μ {result.machAngle === null ? "N/A" : format(result.machAngle, 1)}°
          </text>
        </g>
      )}
    </svg>
  );
}

type PropertyTooltipPayload = Array<{
  payload?: PropertyChartDatum;
}>;

function PropertyTooltip({ active, payload }: { active?: boolean; payload?: PropertyTooltipPayload }) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return <ChartHoverTooltip point={point} />;
}

function PropertyChart({ result, table }: IsentropicFlowVisualizationProps) {
  const chartData: PropertyChartDatum[] = (table.length > 0 ? table : [result]).map((point) => ({
    mach: Number(point.mach.toFixed(3)),
    pressureRatio: Number(point.pressureRatio.toFixed(5)),
    temperatureRatio: Number(point.temperatureRatio.toFixed(5)),
    densityRatio: Number(point.densityRatio.toFixed(5)),
  }));

  return (
    <div className="min-w-0 overflow-hidden">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-foreground text-xl font-semibold">Static ratios versus Mach number</h3>
        <p className="text-muted-foreground text-sm">Mach = {format(result.mach, 3)}</p>
      </div>

      <div className="relative min-w-0">
        <ChartContainer
          config={propertyChartConfig}
          className="[aspect-ratio:auto] h-[280px] max-w-full min-w-0 overflow-hidden"
        >
          <LineChart accessibilityLayer data={chartData} margin={{ top: 18, right: 18, bottom: 28, left: 4 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="mach"
              type="number"
              domain={[0, 5]}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              label={{ value: "Mach number", position: "insideBottom", offset: -12 }}
            />
            <YAxis
              domain={[0, 1]}
              tickLine={false}
              axisLine={false}
              width={44}
              tickFormatter={(value) => format(Number(value), 1)}
            />
            <ReferenceLine
              x={result.mach}
              stroke="var(--foreground)"
              strokeDasharray="4 5"
              strokeOpacity={0.5}
              ifOverflow="extendDomain"
            />
            <ReferenceDot
              x={result.mach}
              y={result.pressureRatio}
              r={5}
              fill="var(--background)"
              stroke="var(--color-pressureRatio)"
              strokeWidth={2.5}
            />
            <ReferenceDot
              x={result.mach}
              y={result.temperatureRatio}
              r={5}
              fill="var(--background)"
              stroke="var(--color-temperatureRatio)"
              strokeWidth={2.5}
            />
            <ReferenceDot
              x={result.mach}
              y={result.densityRatio}
              r={5}
              fill="var(--background)"
              stroke="var(--color-densityRatio)"
              strokeWidth={2.5}
            />
            <ChartTooltip
              content={<PropertyTooltip />}
              cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="pressureRatio"
              name="p/p0"
              stroke="var(--color-pressureRatio)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="temperatureRatio"
              name="T/T0"
              stroke="var(--color-temperatureRatio)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="densityRatio"
              name="rho/rho0"
              stroke="var(--color-densityRatio)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ChartContainer>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <div className="flex items-center gap-2">
          <span className="h-0.5 w-5 rounded-full bg-[var(--chart-1)]" />
          <span className="text-muted-foreground">p/p₀</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-0.5 w-5 rounded-full bg-[var(--chart-2)]" />
          <span className="text-muted-foreground">T/T₀</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-0.5 w-5 rounded-full bg-[var(--chart-3)]" />
          <span className="text-muted-foreground">ρ/ρ₀</span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div>
          <p className="text-muted-foreground">Current Mach</p>
          <p className="text-foreground mt-1 font-semibold tabular-nums">{format(result.mach, 3)}</p>
        </div>
        <div>
          <p className="text-muted-foreground">p/p₀</p>
          <p className="text-foreground mt-1 font-semibold tabular-nums">{format(result.pressureRatio, 5)}</p>
        </div>
        <div>
          <p className="text-muted-foreground">T/T₀</p>
          <p className="text-foreground mt-1 font-semibold tabular-nums">{format(result.temperatureRatio, 5)}</p>
        </div>
        <div>
          <p className="text-muted-foreground">ρ/ρ₀</p>
          <p className="text-foreground mt-1 font-semibold tabular-nums">{format(result.densityRatio, 5)}</p>
        </div>
      </div>
    </div>
  );
}

function ChartHoverTooltip({ point }: { point: PropertyChartDatum }) {
  return (
    <div className="border-border/70 bg-background pointer-events-none min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">M {format(point.mach, 3)}</p>
      <p className="text-muted-foreground mt-1">p/p0 {format(point.pressureRatio, 5)}</p>
      <p className="text-muted-foreground mt-1">T/T0 {format(point.temperatureRatio, 5)}</p>
      <p className="text-muted-foreground mt-1">rho/rho0 {format(point.densityRatio, 5)}</p>
    </div>
  );
}

export function IsentropicFlowVisualization({ result, table }: IsentropicFlowVisualizationProps) {
  return (
    <div className="grid min-w-0 gap-5">
      <NozzleDiagram result={result} />
      <div className="border-border min-w-0 border-t pt-5">
        <PropertyChart result={result} table={table} />
      </div>
    </div>
  );
}
