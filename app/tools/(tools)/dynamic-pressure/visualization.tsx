"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { calculateDynamicPressure, type DynamicPressureResult } from "@packages/backend/tools/logic/dynamic-pressure";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";

interface DynamicPressureVisualizationProps {
  result: DynamicPressureResult;
}

type DynamicPressureDatum = {
  velocityMps: number;
  dynamicPressureKpa: number;
  equivalentAirspeedMps: number;
  label: string;
};

type DynamicPressureTooltipPayload = Array<{
  payload?: DynamicPressureDatum;
}>;

const chartConfig = {
  dynamicPressureKpa: {
    label: "Dynamic pressure",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const buildDatum = (velocityMps: number, densityKgM3: number, label?: string): DynamicPressureDatum => {
  if (velocityMps === 0) {
    return {
      velocityMps: 0,
      dynamicPressureKpa: 0,
      equivalentAirspeedMps: 0,
      label: label ?? "0 m/s",
    };
  }

  const point = calculateDynamicPressure({ velocityMps, densityKgM3 });

  return {
    velocityMps: point.velocityMps,
    dynamicPressureKpa: point.dynamicPressureKpa,
    equivalentAirspeedMps: point.equivalentAirspeedMps,
    label: label ?? `${format(point.velocityMps, 0)} m/s`,
  };
};

function DynamicPressureTooltip({ active, payload }: { active?: boolean; payload?: DynamicPressureTooltipPayload }) {
  const units = useToolUnits();
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div className="border-border/70 bg-background pointer-events-none min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">{units.format(point.velocityMps, "m/s", 0)}</p>
      <p className="text-foreground mt-1 font-mono text-sm font-semibold tabular-nums">
        q = {units.format(point.dynamicPressureKpa, "kPa", 3)}
      </p>
      <p className="text-muted-foreground mt-1">EAS {units.format(point.equivalentAirspeedMps, "m/s", 2)}</p>
    </div>
  );
}

export default function DynamicPressureVisualization({ result }: DynamicPressureVisualizationProps) {
  const units = useToolUnits();
  const maxVelocity = Math.max(160, result.velocityMps * 1.45);
  const stepVelocity = maxVelocity / 72;
  const sampledVelocities = Array.from({ length: 73 }, (_, index) => index * stepVelocity);
  const plottedVelocities = [
    ...sampledVelocities.filter((velocityMps) => Math.abs(velocityMps - result.velocityMps) > stepVelocity * 0.35),
    result.velocityMps,
  ].sort((a, b) => a - b);
  const chartData = plottedVelocities.map((velocityMps) =>
    buildDatum(velocityMps, result.densityKgM3, velocityMps === result.velocityMps ? "Current Condition" : undefined),
  );
  const maxPressureKpa = calculateDynamicPressure({
    velocityMps: maxVelocity,
    densityKgM3: result.densityKgM3,
  }).dynamicPressureKpa;
  return (
    <div className="min-w-0">
      <ChartContainer config={chartConfig} className="[aspect-ratio:auto] h-[300px] w-full max-w-full min-w-0">
        <LineChart data={chartData} margin={{ top: 22, right: 24, bottom: 28, left: 8 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="velocityMps"
            type="number"
            domain={[0, maxVelocity]}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            tickFormatter={(value) =>
              units.value(Number(value), "m/s").toLocaleString("en-US", { maximumFractionDigits: 1 })
            }
            label={{ value: `True Airspeed (${units.unit("m/s")})`, position: "insideBottom", offset: -14 }}
          />
          <YAxis
            dataKey="dynamicPressureKpa"
            type="number"
            domain={[0, maxPressureKpa]}
            tickLine={false}
            axisLine={false}
            width={64}
            tickFormatter={(value) =>
              units.value(Number(value), "kPa").toLocaleString("en-US", { maximumFractionDigits: 1 })
            }
            label={{ value: `q (${units.unit("kPa")})`, angle: -90, position: "insideLeft" }}
          />
          <ChartTooltip
            content={<DynamicPressureTooltip />}
            cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
            isAnimationActive={false}
            wrapperStyle={{ outline: "none", zIndex: 20 }}
          />
          <ReferenceLine
            x={result.velocityMps}
            stroke="var(--chart-2)"
            strokeDasharray="5 5"
            strokeWidth={2}
            label={{ value: "Current", position: "insideTop", fill: "var(--foreground)", fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="dynamicPressureKpa"
            name="Dynamic pressure"
            stroke="var(--color-dynamicPressureKpa)"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 7, stroke: "var(--background)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <ReferenceDot
            x={result.velocityMps}
            y={result.dynamicPressureKpa}
            r={7}
            fill="var(--background)"
            stroke="var(--chart-2)"
            strokeWidth={3}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
}
