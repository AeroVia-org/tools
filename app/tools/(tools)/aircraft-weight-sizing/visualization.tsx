"use client";

import type {
  AircraftWeightResult,
  DistanceUnit,
  WeightUnit,
} from "@packages/backend/tools/logic/aircraft-weight-sizing";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ReferenceLine, XAxis, YAxis } from "recharts";

interface WeightBreakdownChartProps {
  result: AircraftWeightResult;
  weightUnit: WeightUnit;
}

const WeightBreakdownChart = ({ result, weightUnit }: WeightBreakdownChartProps) => {
  // Prepare data for pie chart
  const chartData = [
    {
      name: "Empty Weight",
      value: result.emptyWeight,
      fraction: result.emptyWeightFraction,
      fill: "var(--chart-1)",
      description: "Structure, systems, engines",
    },
    {
      name: "Fuel Weight",
      value: result.fuelWeight,
      fraction: result.fuelWeightFraction,
      fill: "var(--chart-2)",
      description: "Mission fuel + reserves",
    },
    {
      name: "Payload Weight",
      value: result.payloadWeight,
      fraction: result.payloadWeightFraction,
      fill: "var(--chart-3)",
      description: "Passengers, cargo, equipment",
    },
    {
      name: "Crew Weight",
      value: result.crewWeight,
      fraction: result.crewWeightFraction,
      fill: "var(--chart-4)",
      description: "Pilots, flight attendants",
    },
  ];

  const chartConfig = {
    value: {
      label: "Weight",
    },
    "Empty Weight": {
      label: "Empty Weight",
      color: "var(--chart-1)",
    },
    "Fuel Weight": {
      label: "Fuel Weight",
      color: "var(--chart-2)",
    },
    "Payload Weight": {
      label: "Payload Weight",
      color: "var(--chart-3)",
    },
    "Crew Weight": {
      label: "Crew Weight",
      color: "var(--chart-4)",
    },
  } satisfies ChartConfig;

  return (
    <section className="min-w-0 space-y-3">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-foreground text-sm font-semibold">Weight fraction split</h3>
        <p className="text-muted-foreground text-right text-xs">
          Total {result.takeoffWeight.toLocaleString(undefined, { maximumFractionDigits: 0 })} {weightUnit}
        </p>
      </div>

      <ChartContainer config={chartConfig} className="mx-auto h-[290px] w-full max-w-sm min-w-0 overflow-hidden">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            innerRadius={40}
            strokeWidth={2}
            label={({ percent = 0 }) => `${(percent * 100).toFixed(1)}%`}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>
          <ChartTooltip
            content={
              <ChartTooltipContent
                hideLabel
                formatter={(value, name) => {
                  const numValue = typeof value === "number" ? value : 0;
                  const percentage = ((numValue / result.takeoffWeight) * 100).toFixed(1);
                  return [
                    <div key="value" className="flex flex-col gap-1">
                      <span className="font-medium">{name}</span>
                      <span className="text-muted-foreground text-xs">
                        {numValue.toLocaleString(undefined, { maximumFractionDigits: 0 })} {weightUnit} ({percentage}%)
                      </span>
                    </div>,
                  ];
                }}
              />
            }
          />
        </PieChart>
      </ChartContainer>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {chartData.map((segment) => (
          <div key={segment.name} className="flex min-w-0 items-center gap-2">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: segment.fill }} />
            <div className="min-w-0 flex-1">
              <div className="text-foreground truncate text-sm font-medium">{segment.name}</div>
              <div className="text-muted-foreground text-xs">
                {segment.value.toFixed(0)} {weightUnit}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

// Range-Payload Diagram Component
interface RangePayloadChartProps {
  result: AircraftWeightResult;
  weightUnit: WeightUnit;
  distanceUnit: DistanceUnit;
}

type RangePayloadPoint = {
  range: number;
  payload: number;
};

type RangePayloadDatum = {
  range: number;
  payload: number | null;
  currentPayload: number | null;
  isCurrent?: boolean;
};

function formatAxisValue(value: number) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
  return value.toFixed(0);
}

function interpolateEnvelope(points: RangePayloadPoint[]) {
  const interpolated: RangePayloadPoint[] = [];

  points.forEach((point, index) => {
    const nextPoint = points[index + 1];
    if (!nextPoint) {
      interpolated.push(point);
      return;
    }

    const steps = 28;
    for (let step = 0; step < steps; step += 1) {
      const ratio = step / steps;
      interpolated.push({
        range: point.range + (nextPoint.range - point.range) * ratio,
        payload: point.payload + (nextPoint.payload - point.payload) * ratio,
      });
    }
  });

  return interpolated;
}

type RangePayloadTooltipPayload = Array<{
  payload?: RangePayloadDatum;
}>;

function RangePayloadTooltip({
  active,
  payload,
  weightUnit,
  distanceUnit,
}: {
  active?: boolean;
  payload?: RangePayloadTooltipPayload;
  weightUnit: WeightUnit;
  distanceUnit: DistanceUnit;
}) {
  const point = payload?.[0]?.payload;
  const displayedPayload = point?.isCurrent ? point.currentPayload : point?.payload;

  if (!active || !point || displayedPayload === null || displayedPayload === undefined) {
    return null;
  }

  return (
    <div
      className="border-border/70 bg-background pointer-events-none min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg"
      role="status"
    >
      <p className="text-foreground font-semibold">
        {point.isCurrent ? "Current point" : "Envelope"} · Range{" "}
        {point.range.toLocaleString(undefined, { maximumFractionDigits: 0 })} {distanceUnit}
      </p>
      <p className="text-muted-foreground mt-1">
        Payload {displayedPayload.toLocaleString(undefined, { maximumFractionDigits: 0 })} {weightUnit}
      </p>
    </div>
  );
}

const RangePayloadChart = ({ result, weightUnit, distanceUnit }: RangePayloadChartProps) => {
  const envelopePoints = result.rangePayloadPoints?.length
    ? result.rangePayloadPoints
    : [
        { range: 0, payload: result.payloadWeight },
        { range: result.range, payload: result.payloadWeight },
      ];
  const curveData = interpolateEnvelope(envelopePoints);

  const currentPoint = {
    range: result.range,
    payload: result.payloadWeight,
  };
  const maxRange = Math.max(...curveData.map((point) => point.range), currentPoint.range, 1);
  const snapDistance = maxRange * 0.012;
  const chartData: RangePayloadDatum[] = [
    ...curveData
      .filter((point) => Math.abs(point.range - currentPoint.range) > snapDistance)
      .map((point) => ({
        range: point.range,
        payload: point.payload,
        currentPayload: null,
      })),
    {
      range: currentPoint.range,
      payload: null,
      currentPayload: currentPoint.payload,
      isCurrent: true,
    },
  ].sort((a, b) => a.range - b.range);
  const maxPayload = Math.max(...curveData.map((point) => point.payload), currentPoint.payload, 1);

  const chartConfig = {
    payload: {
      label: "Payload",
      color: "var(--chart-1)",
    },
  } satisfies ChartConfig;

  return (
    <section className="min-w-0 space-y-3 border-t pt-6">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-foreground text-sm font-semibold">Range-payload envelope</h3>
        <p className="text-muted-foreground text-right text-xs">
          Current point: {currentPoint.range.toLocaleString(undefined, { maximumFractionDigits: 0 })} {distanceUnit},{" "}
          {currentPoint.payload.toLocaleString(undefined, { maximumFractionDigits: 0 })} {weightUnit}
        </p>
      </div>

      <div className="relative min-w-0">
        <ChartContainer
          config={chartConfig}
          className="[aspect-ratio:auto] h-[300px] w-full max-w-full min-w-0 overflow-hidden"
        >
          <LineChart data={chartData} margin={{ top: 20, right: 8, bottom: 34, left: 4 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="range"
              type="number"
              domain={[0, maxRange * 1.04]}
              stroke="var(--border)"
              tick={{ fill: "var(--muted-foreground)" }}
              tickMargin={8}
              tickFormatter={formatAxisValue}
              label={{
                value: `Range (${distanceUnit})`,
                position: "insideBottom",
                dy: 16,
                fill: "var(--muted-foreground)",
              }}
            />
            <YAxis
              type="number"
              domain={[0, maxPayload * 1.08]}
              stroke="var(--border)"
              tick={{ fill: "var(--muted-foreground)" }}
              tickMargin={6}
              tickFormatter={formatAxisValue}
              width={44}
              label={{
                value: `Payload (${weightUnit})`,
                angle: -90,
                position: "insideLeft",
                offset: 0,
                fill: "var(--muted-foreground)",
              }}
            />
            <ChartTooltip
              content={<RangePayloadTooltip distanceUnit={distanceUnit} weightUnit={weightUnit} />}
              cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
              isAnimationActive={false}
            />
            <Line
              type="linear"
              dataKey="payload"
              stroke="var(--chart-1)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }}
              connectNulls
              isAnimationActive={false}
            />
            <Line
              type="linear"
              dataKey="currentPayload"
              name="Current point"
              stroke="transparent"
              strokeWidth={0}
              dot={{ r: 6, fill: "var(--chart-2)", stroke: "var(--card)", strokeWidth: 2 }}
              activeDot={{ r: 7, fill: "var(--chart-2)", stroke: "var(--background)", strokeWidth: 2 }}
              connectNulls={false}
              isAnimationActive={false}
              legendType="none"
            />
            <ReferenceLine x={currentPoint.range} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
            <ReferenceLine y={currentPoint.payload} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
          </LineChart>
        </ChartContainer>
      </div>
    </section>
  );
};

// Main Visualization Component
interface AircraftWeightVisualizationProps {
  result: AircraftWeightResult;
  weightUnit: WeightUnit;
  distanceUnit: DistanceUnit;
}

export default function Visualization({ result, weightUnit, distanceUnit }: AircraftWeightVisualizationProps) {
  return (
    <div className="min-w-0 space-y-6">
      <WeightBreakdownChart result={result} weightUnit={weightUnit} />
      <RangePayloadChart result={result} weightUnit={weightUnit} distanceUnit={distanceUnit} />
    </div>
  );
}
