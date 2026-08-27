import type { FatigueLifeResult } from "@packages/backend/tools/logic/fatigue-life-estimator";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const chartConfig = {
  stressMpa: {
    label: "Stress amplitude",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export default function FatigueLifeVisualization({ result }: { result: FatigueLifeResult }) {
  const xMin = Math.max(0, Math.floor(result.log10CyclesToFailure) - 2);
  const xMax = Math.ceil(result.log10CyclesToFailure) + 2;
  const sampled = Array.from({ length: 49 }, (_, index) => xMin + ((xMax - xMin) * index) / 48);
  const logCycles = [
    ...sampled.filter((value) => Math.abs(value - result.log10CyclesToFailure) > (xMax - xMin) / 96),
    result.log10CyclesToFailure,
  ].sort((a, b) => a - b);
  const chartData = logCycles.map((value) => ({
    logCycles: value,
    stressMpa: result.fatigueStrengthCoefficientMpa * (2 * 10 ** value) ** result.fatigueStrengthExponent,
  }));

  return (
    <div className="grid min-w-0 gap-5">
      <svg
        aria-label="A fatigue coupon under alternating axial stress before the stress-life curve"
        className="block aspect-[660/170] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 660 170"
      >
        <defs>
          <ToolArrowMarker id="fatigue-load-arrow" className="fill-secondary" />
        </defs>
        <path
          d="M 190 52 H 256 C 282 52 286 72 310 72 H 350 C 374 72 378 52 404 52 H 470 V 118 H 404 C 378 118 374 98 350 98 H 310 C 286 98 282 118 256 118 H 190 Z"
          className="fill-background stroke-foreground"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <ToolArrowLine
          fromX={174}
          fromY={85}
          toX={92}
          toY={85}
          markerId="fatigue-load-arrow"
          className="stroke-secondary fill-none"
          strokeWidth="3"
        />
        <ToolArrowLine
          fromX={486}
          fromY={85}
          toX={568}
          toY={85}
          markerId="fatigue-load-arrow"
          className="stroke-secondary fill-none"
          strokeWidth="3"
        />
        <line x1="330" x2="330" y1="72" y2="98" className="stroke-primary" strokeDasharray="4 4" strokeWidth="3" />
        <text x="330" y="28" className="fill-secondary text-[15px] font-semibold" textAnchor="middle">
          Alternating Stress ±{format(result.stressAmplitudeMpa, 0)} MPa
        </text>
        <text x="330" y="148" className="fill-muted-foreground text-[13px]" textAnchor="middle">
          Critical Section · 10^{format(result.log10CyclesToFailure, 2)} Cycles
        </text>
      </svg>

      <ChartContainer
        config={chartConfig}
        initialDimension={{ width: 300, height: 340 }}
        className="[aspect-ratio:auto] h-[340px] w-full max-w-full min-w-0"
      >
        <LineChart accessibilityLayer data={chartData} margin={{ top: 20, right: 22, bottom: 30, left: 8 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="logCycles"
            type="number"
            domain={[xMin, xMax]}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            tickFormatter={(value) => `10^${format(Number(value), 0)}`}
            label={{ value: "Cycles to Failure (Log Scale)", position: "insideBottom", offset: -14 }}
          />
          <YAxis
            dataKey="stressMpa"
            type="number"
            tickLine={false}
            axisLine={false}
            width={62}
            tickFormatter={(value) => format(Number(value), 0)}
            label={{ value: "Stress (MPa)", angle: -90, position: "insideLeft" }}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) => {
                  const point = payload?.[0]?.payload as { logCycles?: number } | undefined;
                  return point?.logCycles === undefined ? "Fatigue life" : `10^${format(point.logCycles, 2)} cycles`;
                }}
                formatter={(value) => [`${format(Number(value), 1)} MPa`, "Stress amplitude"]}
              />
            }
            cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
            isAnimationActive={false}
          />
          <ReferenceLine
            x={result.log10CyclesToFailure}
            stroke="var(--chart-2)"
            strokeDasharray="5 6"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="stressMpa"
            stroke="var(--color-stressMpa)"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6, stroke: "var(--background)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <ReferenceDot
            x={result.log10CyclesToFailure}
            y={result.stressAmplitudeMpa}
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
