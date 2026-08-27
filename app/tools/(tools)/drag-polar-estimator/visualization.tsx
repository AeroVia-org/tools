"use client";

import type { DragPolarEstimateResult } from "@packages/backend/tools/logic/drag-polar-estimator";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";

const chartConfig = {
  cd: {
    label: "CD",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const format = (value: number, digits = 3) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const chartPointRadius = 7;

type DragPolarDatum = {
  cl: number;
  cd: number;
};

type DragPolarTooltipPayload = Array<{
  payload?: DragPolarDatum;
}>;

function DragPolarTooltip({ active, payload }: { active?: boolean; payload?: DragPolarTooltipPayload }) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div
      className="border-border/70 bg-background pointer-events-none min-w-40 rounded-md border px-3 py-2 text-xs shadow-lg"
      role="status"
    >
      <p className="text-foreground font-semibold">Fitted polar</p>
      <p className="text-muted-foreground mt-1">CL {format(point.cl, 3)}</p>
      <p className="text-muted-foreground mt-1">CD {format(point.cd, 4)}</p>
      <p className="text-muted-foreground mt-1">L/D {format(point.cl / point.cd, 2)}</p>
    </div>
  );
}

export default function DragPolarVisualization({ result }: { result: DragPolarEstimateResult }) {
  const plottedLiftCoefficients = [
    result.liftCoefficient1,
    result.liftCoefficient2,
    result.targetLiftCoefficient,
    result.optimumLiftCoefficient,
  ];
  const minCl = Math.min(0, ...plottedLiftCoefficients) - 0.12;
  const maxCl = Math.max(0.8, ...plottedLiftCoefficients) + 0.18;
  const clStep = (maxCl - minCl) / 71;
  const sampledLiftCoefficients = Array.from({ length: 72 }, (_, index) => minCl + index * clStep);
  const specialLiftCoefficients = Array.from(
    new Set([
      result.liftCoefficient1,
      result.liftCoefficient2,
      result.targetLiftCoefficient,
      result.optimumLiftCoefficient,
    ]),
  );
  const chartLiftCoefficients = [
    ...sampledLiftCoefficients.filter(
      (cl) => !specialLiftCoefficients.some((specialCl) => Math.abs(specialCl - cl) < clStep * 0.35),
    ),
    ...specialLiftCoefficients,
  ].sort((a, b) => a - b);
  const chartData: DragPolarDatum[] = chartLiftCoefficients.map((cl) => {
    const cd = result.zeroLiftDragCoefficient + result.inducedDragFactor * cl ** 2;

    return {
      cl: Number(cl.toFixed(4)),
      cd: Number(cd.toFixed(5)),
    };
  });
  const point1Cd = result.zeroLiftDragCoefficient + result.inducedDragFactor * result.liftCoefficient1 ** 2;
  const point2Cd = result.zeroLiftDragCoefficient + result.inducedDragFactor * result.liftCoefficient2 ** 2;
  const optimumCd = result.zeroLiftDragCoefficient + result.inducedDragFactor * result.optimumLiftCoefficient ** 2;

  return (
    <div className="grid min-w-0 gap-4">
      <div className="relative min-w-0">
        <ChartContainer config={chartConfig} className="[aspect-ratio:auto] h-[310px] w-full max-w-full min-w-0">
          <LineChart data={chartData} margin={{ top: 22, right: 24, bottom: 26, left: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="cl"
              type="number"
              domain={[minCl, maxCl]}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tickFormatter={(value) => format(Number(value), 2)}
              label={{ value: "lift coefficient CL", position: "insideBottom", offset: -12 }}
            />
            <YAxis
              dataKey="cd"
              type="number"
              tickLine={false}
              axisLine={false}
              width={54}
              tickFormatter={(value) => format(Number(value), 3)}
              label={{ value: "CD", angle: -90, position: "insideLeft" }}
            />
            <ReferenceLine
              y={result.zeroLiftDragCoefficient}
              stroke="var(--muted-foreground)"
              strokeDasharray="5 5"
              strokeWidth={1.5}
            />
            <ReferenceLine
              x={result.targetLiftCoefficient}
              stroke="var(--foreground)"
              strokeDasharray="5 5"
              strokeWidth={1.5}
            />
            <ChartTooltip
              content={<DragPolarTooltip />}
              cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="cd"
              name="Fitted polar"
              stroke="var(--color-cd)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: chartPointRadius, stroke: "var(--background)", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <ReferenceDot
              x={result.liftCoefficient1}
              y={point1Cd}
              r={chartPointRadius}
              fill="var(--background)"
              stroke="var(--muted-foreground)"
              strokeWidth={2}
            />
            <ReferenceDot
              x={result.liftCoefficient2}
              y={point2Cd}
              r={chartPointRadius}
              fill="var(--background)"
              stroke="var(--muted-foreground)"
              strokeWidth={2}
            />
            <ReferenceDot
              x={result.targetLiftCoefficient}
              y={result.targetDragCoefficient}
              r={chartPointRadius}
              fill="var(--background)"
              stroke="var(--foreground)"
              strokeWidth={3}
            />
            <ReferenceDot
              x={result.optimumLiftCoefficient}
              y={optimumCd}
              r={chartPointRadius}
              fill="var(--background)"
              stroke="var(--chart-2)"
              strokeWidth={3}
            />
          </LineChart>
        </ChartContainer>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <LegendLine color="var(--chart-1)" label="Fitted polar" />
        <LegendDot color="var(--muted-foreground)" label="Source points" />
        <LegendDot color="var(--foreground)" label="Target point" />
        <LegendDot color="var(--chart-2)" label="Best L/D point" />
        <LegendLine color="var(--muted-foreground)" dashed label="CD0 baseline" />
      </div>
    </div>
  );
}

function LegendLine({ color, dashed, label }: { color: string; dashed?: boolean; label: string }) {
  return (
    <span className="text-muted-foreground inline-flex items-center gap-2">
      <span
        className="h-0.5 w-5 rounded-full"
        style={{
          backgroundColor: dashed ? "transparent" : color,
          borderTop: dashed ? `2px dashed ${color}` : undefined,
        }}
      />
      {label}
    </span>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="text-muted-foreground inline-flex items-center gap-2">
      <span className="bg-background h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: color }} />
      {label}
    </span>
  );
}
