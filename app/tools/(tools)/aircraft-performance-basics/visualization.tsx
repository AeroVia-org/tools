"use client";

import { useToolUnits } from "../../components/use-tool-units";

import type {
  DragPolarResult,
  PerformanceCurveResult,
  SpeedPerformanceResult,
} from "@packages/backend/tools/logic/aircraft-performance-basics";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";

interface AircraftPerformanceVisualizationProps {
  optimum: DragPolarResult;
  speedPoint: SpeedPerformanceResult;
  curve: PerformanceCurveResult;
}

const chartConfig = {
  drag: {
    label: "Drag required",
    color: "var(--chart-1)",
  },
  powerKw: {
    label: "Power required",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

type PerformanceChartDatum = {
  speed: number;
  drag: number;
  powerKw: number;
  liftToDragRatio: number;
  liftCoefficient: number;
  isSelected?: boolean;
};

type PerformanceTooltipPayload = Array<{
  dataKey?: string;
  value?: number;
  color?: string;
  payload?: PerformanceChartDatum;
}>;

function formatSpeed(value: number) {
  return `${value.toFixed(1)} m/s`;
}

function PerformanceTooltip({ active, payload }: { active?: boolean; payload?: PerformanceTooltipPayload }) {
  const units = useToolUnits();
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div
      className="border-border/70 bg-background pointer-events-none min-w-48 rounded-md border px-3 py-2 text-xs shadow-lg"
      role="status"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-foreground font-semibold">{units.format(point.speed, "m/s", 1)}</p>
        {point.isSelected && <span className="text-muted-foreground">selected</span>}
      </div>
      <div className="mt-2 grid gap-1">
        {payload?.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.dataKey === "drag" ? "Drag" : "Power"}
            </span>
            <span className="text-foreground font-medium">
              {entry.dataKey === "drag"
                ? `${units.format(Number(entry.value), "N", 0)}`
                : `${units.format(Number(entry.value), "kW", 1)}`}
            </span>
          </div>
        ))}
      </div>
      <p className="text-muted-foreground mt-2">L/D {point.liftToDragRatio.toFixed(2)}</p>
    </div>
  );
}

export function AircraftPerformanceVisualization({
  optimum,
  speedPoint,
  curve,
}: AircraftPerformanceVisualizationProps) {
  const units = useToolUnits();
  const sampleSpacing = curve.points.length > 1 ? curve.points[1].trueAirspeedMps - curve.points[0].trueAirspeedMps : 1;
  const selectedDatum: PerformanceChartDatum = {
    speed: Number(speedPoint.trueAirspeedMps.toFixed(2)),
    drag: Number(speedPoint.dragN.toFixed(1)),
    powerKw: Number((speedPoint.powerRequiredW / 1000).toFixed(2)),
    liftToDragRatio: Number(speedPoint.liftToDragRatio.toFixed(2)),
    liftCoefficient: Number(speedPoint.liftCoefficient.toFixed(3)),
    isSelected: true,
  };
  const chartData = [
    ...curve.points
      .filter((point) => Math.abs(point.trueAirspeedMps - speedPoint.trueAirspeedMps) > sampleSpacing * 0.4)
      .map((point) => ({
        speed: Number(point.trueAirspeedMps.toFixed(2)),
        drag: Number(point.dragN.toFixed(1)),
        powerKw: Number((point.powerRequiredW / 1000).toFixed(2)),
        liftToDragRatio: Number(point.liftToDragRatio.toFixed(2)),
        liftCoefficient: Number(point.liftCoefficient.toFixed(3)),
      })),
    selectedDatum,
  ].sort((a, b) => a.speed - b.speed);
  const dragBalance = speedPoint.parasiteDragCoefficient + speedPoint.inducedDragCoefficient;
  const parasiteShare = (speedPoint.parasiteDragCoefficient / dragBalance) * 100;
  const inducedShare = 100 - parasiteShare;

  return (
    <div className="grid min-w-0 gap-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-foreground text-xl font-semibold">Drag and power required</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Slow flight is induced-drag limited; fast flight is parasite-drag limited.
          </p>
        </div>
        <div className="text-muted-foreground text-sm">
          Min power: <span className="text-foreground font-medium">{formatSpeed(optimum.minimumPowerSpeedMps)}</span>
        </div>
      </div>

      <div className="min-w-0">
        <ChartContainer config={chartConfig} className="[aspect-ratio:auto] h-[340px] w-full max-w-full min-w-0">
          <LineChart data={chartData} margin={{ top: 20, right: 18, bottom: 28, left: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="speed"
              type="number"
              domain={["dataMin", "dataMax"]}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              label={{ value: `true airspeed (${units.unit("m/s")})`, position: "insideBottom", offset: -10 }}
              tickFormatter={(value) =>
                units.value(Number(value), "m/s").toLocaleString("en-US", { maximumFractionDigits: 1 })
              }
            />
            <YAxis
              yAxisId="drag"
              tickLine={false}
              axisLine={false}
              width={52}
              tickFormatter={(value) => units.format(Number(value), "N", 0)}
            />
            <YAxis
              yAxisId="power"
              orientation="right"
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(value) => units.format(Number(value), "kW", 0)}
            />
            <ReferenceLine
              x={optimum.minimumDragSpeedMps}
              yAxisId="drag"
              stroke="var(--chart-1)"
              strokeDasharray="5 5"
              strokeWidth={1.5}
              ifOverflow="extendDomain"
            />
            <ReferenceLine
              x={optimum.minimumPowerSpeedMps}
              yAxisId="drag"
              stroke="var(--chart-2)"
              strokeDasharray="5 5"
              strokeWidth={1.5}
              ifOverflow="extendDomain"
            />
            <ReferenceLine
              x={selectedDatum.speed}
              yAxisId="drag"
              stroke="var(--foreground)"
              strokeWidth={1.5}
              ifOverflow="extendDomain"
            />
            <ChartTooltip
              content={<PerformanceTooltip />}
              cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
              isAnimationActive={false}
            />
            <Line
              yAxisId="drag"
              type="monotone"
              dataKey="drag"
              stroke="var(--color-drag)"
              strokeWidth={3}
              dot={({ payload, cx, cy }) =>
                payload?.isSelected ? (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={5.5}
                    fill="var(--background)"
                    stroke="var(--color-drag)"
                    strokeWidth={2.5}
                  />
                ) : (
                  <g />
                )
              }
              activeDot={{ r: 5.5, stroke: "var(--background)", strokeWidth: 2.5 }}
              isAnimationActive={false}
            />
            <Line
              yAxisId="power"
              type="monotone"
              dataKey="powerKw"
              stroke="var(--color-powerKw)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5.5, stroke: "var(--background)", strokeWidth: 2.5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ChartContainer>
      </div>

      <div className="grid min-w-0 gap-4">
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
          <div className="text-muted-foreground flex items-center gap-2">
            <span className="h-0.5 w-5 rounded-full bg-[var(--chart-1)]" />
            Drag required
          </div>
          <div className="text-muted-foreground flex items-center gap-2">
            <span className="h-0.5 w-5 rounded-full bg-[var(--chart-2)]" />
            Power required
          </div>
          <div className="text-muted-foreground flex items-center gap-2">
            <span className="bg-foreground h-3 w-0.5 rounded-full" />
            Selected speed
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <p className="text-muted-foreground text-xs">K</p>
            <p className="text-foreground mt-1 font-semibold">{optimum.inducedDragFactor.toFixed(4)}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Selected CL</p>
            <p className="text-foreground mt-1 font-semibold">{speedPoint.liftCoefficient.toFixed(3)}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Parasite share</p>
            <p className="text-foreground mt-1 font-semibold">{parasiteShare.toFixed(0)}%</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Induced share</p>
            <p className="text-foreground mt-1 font-semibold">{inducedShare.toFixed(0)}%</p>
          </div>
        </div>
      </div>
    </div>
  );
}
