"use client";

import {
  calculateFreeSpacePathLoss,
  type FreeSpacePathLossResult,
} from "@packages/backend/tools/logic/free-space-path-loss";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const chartConfig = {
  pathLoss: {
    label: "Path loss",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

type DistanceSweepPoint = {
  multiplier: string;
  distanceKm: number;
  pathLoss: number;
  label: string;
};

function PathLossTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{
    value?: number | string;
    payload?: DistanceSweepPoint;
  }>;
  label?: string;
}) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0]?.payload;
  const value = Number(payload[0]?.value);

  if (!point || !Number.isFinite(value)) {
    return null;
  }

  return (
    <div className="border-border/70 bg-background min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">{point.label || label}</p>
      <p className="text-foreground mt-1 font-mono text-sm font-semibold tabular-nums">{format(value, 2)} dB</p>
      <p className="text-muted-foreground mt-1">{format(point.distanceKm, 4)} km path distance</p>
    </div>
  );
}

export default function Visualization({ result }: { result: FreeSpacePathLossResult }) {
  const wavefronts = [34, 58, 82, 106, 130];
  const distanceSweep: DistanceSweepPoint[] = [0.1, 0.2, 0.5, 1, 2, 5, 10].map((multiplier) => {
    const point = calculateFreeSpacePathLoss({
      distanceKm: Math.max(result.distanceKm * multiplier, 0.000001),
      frequencyMHz: result.frequencyMHz,
    });
    return {
      multiplier: `${multiplier}x`,
      distanceKm: point.distanceKm,
      pathLoss: point.pathLossDb,
      label: multiplier === 1 ? "current" : `${multiplier}x range`,
    };
  });

  return (
    <div className="grid gap-5">
      <div className="grid min-w-0 gap-6">
        <div className="min-w-0">
          <svg
            viewBox="42 48 548 338"
            className="block h-[330px] w-full"
            role="img"
            aria-label="Free-space RF spreading visualization"
          >
            <defs>
              <ToolArrowMarker id="rf-arrow" size="heavy" className="fill-primary" />
            </defs>
            <ToolArrowLine
              fromX={126}
              fromY={204}
              toX={494}
              toY={204}
              markerId="rf-arrow"
              size="heavy"
              className="stroke-primary"
              strokeWidth="5"
            />
            {wavefronts.map((radius, index) => (
              <ellipse
                key={radius}
                cx={142 + index * 74}
                cy="204"
                rx={radius * 0.7}
                ry={radius * 1.16}
                className="stroke-primary/50 fill-none"
                strokeWidth="2"
                style={{ opacity: 0.78 - index * 0.12 }}
              />
            ))}
            <g transform="translate(76 204)">
              <path d="M 0 -42 V 42" className="stroke-primary" strokeWidth="5" strokeLinecap="round" />
              <path d="M 0 -28 C 30 -18 30 18 0 28" className="stroke-primary fill-none" strokeWidth="4" />
              <circle cx="0" cy="0" r="7" className="fill-primary" />
            </g>
            <g transform="translate(544 204)">
              <path d="M 0 -42 V 42" className="stroke-primary" strokeWidth="5" strokeLinecap="round" />
              <path d="M 0 -28 C -30 -18 -30 18 0 28" className="stroke-primary fill-none" strokeWidth="4" />
              <circle cx="0" cy="0" r="7" className="fill-primary" />
            </g>
            <text x="54" y="302" className="fill-muted-foreground text-[12px]">
              transmitter
            </text>
            <text x="510" y="302" className="fill-muted-foreground text-[12px]">
              receiver
            </text>
          </svg>
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 text-sm">
            <p className="text-foreground font-semibold">Range sensitivity</p>
            <p className="text-muted-foreground">20 dB per 10x distance</p>
          </div>

          <div className="relative">
            <ChartContainer
              config={chartConfig}
              className="[aspect-ratio:auto] h-[360px] w-full max-w-full min-w-0 overflow-hidden"
            >
              <LineChart data={distanceSweep} margin={{ top: 20, right: 24, bottom: 24, left: 12 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="multiplier" tickLine={false} axisLine={false} tickMargin={10} />
                <YAxis
                  unit=" dB"
                  tickLine={false}
                  axisLine={false}
                  width={66}
                  tickFormatter={(value) => format(Number(value), 0)}
                />
                <ChartTooltip
                  allowEscapeViewBox={{ x: true, y: true }}
                  content={<PathLossTooltip />}
                  cursor={{ stroke: "var(--border)", strokeDasharray: "4 4" }}
                  isAnimationActive={false}
                  wrapperStyle={{ outline: "none", zIndex: 20 }}
                />
                <ReferenceLine
                  x="1x"
                  stroke="var(--chart-2)"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  label={{ value: "current", position: "insideTop", fill: "var(--foreground)", fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  name="Path loss"
                  dataKey="pathLoss"
                  stroke="var(--color-pathLoss)"
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2, fill: "var(--background)" }}
                  activeDot={{ r: 7, stroke: "var(--background)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
                <ReferenceDot
                  x="1x"
                  y={result.pathLossDb}
                  r={7}
                  fill="var(--background)"
                  stroke="var(--chart-2)"
                  strokeWidth={3}
                />
              </LineChart>
            </ChartContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
