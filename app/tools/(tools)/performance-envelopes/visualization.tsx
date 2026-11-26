"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import type { StallSpeedForLoadResult, VnEnvelopeResult } from "@packages/backend/tools/logic/performance-envelopes";
import { Area, AreaChart, CartesianGrid, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";

interface PerformanceEnvelopeVisualizationProps {
  envelope: VnEnvelopeResult;
  selectedStall: StallSpeedForLoadResult;
}

const chartConfig = {
  positive: { label: "Positive limit", color: "var(--chart-1)" },
  negative: { label: "Negative limit", color: "var(--chart-2)" },
} satisfies ChartConfig;

export function PerformanceEnvelopeVisualization({ envelope, selectedStall }: PerformanceEnvelopeVisualizationProps) {
  const units = useToolUnits();
  const maxSpeed = envelope.designDiveSpeedMps;
  const selectedSpeed = Math.min(selectedStall.requiredSpeedMps, maxSpeed);
  const data = Array.from({ length: 84 }, (_, index) => {
    const speed = (index / 83) * maxSpeed;
    const positiveStall = Math.min((speed / envelope.stallSpeedMps) ** 2, envelope.positiveLimitLoadFactor);
    const negativeStall = Math.max(-((speed / envelope.stallSpeedMps) ** 2), envelope.negativeLimitLoadFactor);

    return {
      speed: Number(speed.toFixed(2)),
      positive: Number(positiveStall.toFixed(3)),
      negative: Number(negativeStall.toFixed(3)),
    };
  });

  const selectedLoad = Math.min(
    Math.max(selectedStall.loadFactor, envelope.negativeLimitLoadFactor),
    envelope.positiveLimitLoadFactor,
  );

  return (
    <div className="min-w-0">
      <ChartContainer config={chartConfig} className="[aspect-ratio:auto] h-[340px] w-full max-w-full min-w-0">
        <AreaChart data={data} margin={{ left: 8, right: 18, top: 18, bottom: 12 }}>
          <CartesianGrid strokeDasharray="3 4" vertical={false} />
          <XAxis
            dataKey="speed"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            type="number"
            domain={[0, maxSpeed]}
            tickFormatter={(value) => units.format(Number(value), "m/s", 0)}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={42}
            domain={[envelope.negativeLimitLoadFactor * 1.15, envelope.positiveLimitLoadFactor * 1.12]}
            tickFormatter={(value) => `${Number(value).toFixed(0)}g`}
          />
          <ChartTooltip
            cursor={{ stroke: "var(--border)", strokeWidth: 1.5 }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const positive = payload.find((item) => item.dataKey === "positive")?.value;
              const negative = payload.find((item) => item.dataKey === "negative")?.value;

              return (
                <div className="border-border bg-popover text-popover-foreground rounded-md border px-3 py-2 text-sm shadow-md">
                  <p className="font-medium">{units.format(Number(label), "m/s", 1)}</p>
                  <p className="text-muted-foreground">Positive: {Number(positive).toFixed(2)} g</p>
                  <p className="text-muted-foreground">Negative: {Number(negative).toFixed(2)} g</p>
                </div>
              );
            }}
          />
          <Area
            dataKey="positive"
            type="monotone"
            stroke="var(--color-positive)"
            strokeWidth={3}
            fill="var(--color-positive)"
            fillOpacity={0.14}
            activeDot={{ r: 5, strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <Area
            dataKey="negative"
            type="monotone"
            stroke="var(--color-negative)"
            strokeWidth={3}
            fill="var(--color-negative)"
            fillOpacity={0.1}
            activeDot={{ r: 5, strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <ReferenceLine x={envelope.maneuverSpeedMps} stroke="var(--chart-1)" strokeDasharray="5 5" />
          <ReferenceLine x={envelope.designDiveSpeedMps} stroke="var(--destructive)" strokeDasharray="5 5" />
          <ReferenceLine y={0} stroke="var(--border)" />
          <ReferenceDot
            x={selectedSpeed}
            y={selectedLoad}
            r={6}
            fill="var(--background)"
            stroke="var(--foreground)"
            strokeWidth={3}
          />
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
