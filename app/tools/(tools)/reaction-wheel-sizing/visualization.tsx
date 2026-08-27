import type { ReactionWheelSizingResult } from "@packages/backend/tools/logic/reaction-wheel-sizing";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@packages/ui/components/ui/chart";
import { Area, AreaChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts";

const chartConfig = {
  momentum: {
    label: "Stored momentum",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

export default function ReactionWheelSizingVisualization({ result }: { result: ReactionWheelSizingResult }) {
  const chartData = result.momentumBuildSamples.map((sample) => ({
    time: sample.timeS,
    momentum: sample.commandedMomentumNms,
  }));
  const domainMax = result.requiredMomentumNms * 1.12;

  return (
    <ChartContainer
      config={chartConfig}
      initialDimension={{ width: 560, height: 310 }}
      className="[aspect-ratio:auto] h-[310px] w-full max-w-full min-w-0"
    >
      <AreaChart accessibilityLayer data={chartData} margin={{ top: 26, right: 28, bottom: 28, left: 8 }}>
        <defs>
          <linearGradient id="reaction-wheel-momentum-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-momentum)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--color-momentum)" stopOpacity="0.03" />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 5" />
        <XAxis
          dataKey="time"
          type="number"
          domain={[0, result.torqueDurationS]}
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          tickFormatter={(value) => `${format(Number(value), 0)} s`}
          label={{ value: "Torque duration", position: "insideBottom", offset: -16 }}
        />
        <YAxis
          dataKey="momentum"
          type="number"
          domain={[0, domainMax]}
          tickLine={false}
          axisLine={false}
          width={62}
          tickFormatter={(value) => format(Number(value), 1)}
          label={{ value: "N·m·s", angle: -90, position: "insideLeft" }}
        />
        <ReferenceLine
          y={result.requiredMomentumNms}
          stroke="var(--chart-2)"
          strokeDasharray="6 6"
          strokeWidth={2.5}
          label={{ value: "Capacity", position: "insideTopRight", fill: "var(--muted-foreground)" }}
        />
        <ChartTooltip
          cursor={{ stroke: "var(--border)", strokeDasharray: "4 5" }}
          content={
            <ChartTooltipContent
              labelFormatter={(label) => `${format(Number(label), 1)} s`}
              formatter={(value) => [`${format(Number(value), 2)} N·m·s`, "Stored momentum"]}
            />
          }
          isAnimationActive={false}
        />
        <Area
          type="linear"
          dataKey="momentum"
          stroke="var(--color-momentum)"
          fill="url(#reaction-wheel-momentum-fill)"
          strokeWidth={3}
          activeDot={{ r: 6, stroke: "var(--background)", strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  );
}
