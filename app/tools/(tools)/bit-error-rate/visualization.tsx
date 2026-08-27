"use client";

import type { BitErrorRateResult } from "@packages/backend/tools/logic/bit-error-rate";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";

const BER_FLOOR = 1e-12;

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const formatProbability = (value: number) => {
  if (value <= 0) {
    return `< ${BER_FLOOR.toExponential(0)}`;
  }

  return value < 0.001 ? value.toExponential(2) : format(value, 4);
};

const formatBitSpacing = (value: number) => {
  if (!Number.isFinite(value)) {
    return `more than ${format(1 / BER_FLOOR, 0)} bits`;
  }

  return `${format(value, value >= 100 ? 0 : 1)} bits`;
};

const chartConfig = {
  logBitErrorRate: {
    label: "BER",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

type CurvePoint = {
  ebN0Db: number;
  bitErrorRate: number;
  plotBitErrorRate: number;
  logBitErrorRate: number;
};

function BerTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    payload?: CurvePoint;
  }>;
}) {
  if (!active || !payload?.length || !payload[0]?.payload) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="border-border/70 bg-background min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">Eb/N0 {format(point.ebN0Db, 1)} dB</p>
      <p className="text-foreground mt-1 font-mono text-sm font-semibold tabular-nums">
        BER {formatProbability(point.bitErrorRate)}
      </p>
      <p className="text-muted-foreground mt-1">one error per {formatBitSpacing(1 / point.plotBitErrorRate)}</p>
    </div>
  );
}

export default function Visualization({ result }: { result: BitErrorRateResult }) {
  const chartData: CurvePoint[] = result.curvePoints.map((point) => ({
    ...point,
    plotBitErrorRate: Math.max(point.bitErrorRate, BER_FLOOR),
    logBitErrorRate: Math.log10(Math.max(point.bitErrorRate, BER_FLOOR)),
  }));
  const currentPoint: CurvePoint = {
    ebN0Db: result.ebN0Db,
    bitErrorRate: result.bitErrorRate,
    plotBitErrorRate: Math.max(result.bitErrorRate, BER_FLOOR),
    logBitErrorRate: Math.log10(Math.max(result.bitErrorRate, BER_FLOOR)),
  };
  const xTicks = [-5, 0, 5, 10, 15, 20, 25, 30];
  const yTicks = [-12, -10, -8, -6, -4, -2, 0];
  const constellationPoints =
    result.modulation === "bpsk"
      ? [
          { x: 104, y: 104, label: "0" },
          { x: 216, y: 104, label: "1" },
        ]
      : [
          { x: 112, y: 56, label: "00" },
          { x: 208, y: 56, label: "01" },
          { x: 112, y: 152, label: "11" },
          { x: 208, y: 152, label: "10" },
        ];
  const noiseRadius = Math.max(12, Math.min(58, 58 / Math.sqrt(result.ebN0Linear)));

  return (
    <div className="grid min-w-0 gap-5">
      <p className="text-muted-foreground text-sm">
        The curve shows how bit errors collapse as energy per bit rises; the constellation sketch shows the noise spread
        that must stay away from the decision boundary.
      </p>
      <div className="grid min-w-0 gap-6">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 text-sm">
            <p className="text-foreground font-semibold">Bit error probability vs Eb/N0</p>
            <p className="text-muted-foreground">log scale, lower is better</p>
          </div>

          <div className="relative min-w-0">
            <ChartContainer
              config={chartConfig}
              className="[aspect-ratio:auto] h-[380px] w-full max-w-full min-w-0 overflow-hidden"
            >
              <LineChart data={chartData} margin={{ top: 24, right: 26, bottom: 28, left: 10 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="ebN0Db"
                  type="number"
                  domain={[-5, 30]}
                  ticks={xTicks}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  tickFormatter={(value) => `${format(Number(value), 0)}`}
                />
                <YAxis
                  dataKey="logBitErrorRate"
                  type="number"
                  domain={[-12, 0]}
                  ticks={yTicks}
                  tickLine={false}
                  axisLine={false}
                  width={72}
                  tickFormatter={(value) => (Number(value) === 0 ? "1" : `1e${Number(value)}`)}
                />
                <ChartTooltip
                  content={<BerTooltip />}
                  cursor={{ stroke: "var(--border)", strokeDasharray: "4 4" }}
                  isAnimationActive={false}
                  wrapperStyle={{ outline: "none", zIndex: 20 }}
                />
                <ReferenceLine x={result.ebN0Db} stroke="var(--border)" strokeDasharray="4 4" strokeWidth={2} />
                <Line
                  type="monotone"
                  name="BER"
                  dataKey="logBitErrorRate"
                  stroke="var(--color-logBitErrorRate)"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 6, stroke: "var(--background)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
                <ReferenceDot
                  x={currentPoint.ebN0Db}
                  y={currentPoint.logBitErrorRate}
                  r={7}
                  fill="var(--background)"
                  stroke="var(--color-logBitErrorRate)"
                  strokeWidth={3}
                />
              </LineChart>
            </ChartContainer>
          </div>

          <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <span className="text-muted-foreground text-xs">Current Eb/N0</span>
              <p className="text-foreground font-semibold">{format(result.ebN0Db, 2)} dB</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Bit error rate</span>
              <p className="text-foreground font-semibold">{formatProbability(result.bitErrorRate)}</p>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 text-sm">
            <p className="text-foreground font-semibold">Decision space</p>
            <p className="text-muted-foreground">{result.bitsPerSymbol} bits per symbol</p>
          </div>

          <div className="relative min-h-[330px] overflow-hidden">
            <svg
              viewBox="0 0 320 260"
              className="absolute inset-0 h-full w-full"
              role="img"
              aria-label="BER decision geometry"
            >
              <line x1="34" y1="130" x2="286" y2="130" className="stroke-border" strokeWidth="2" />
              <line x1="160" y1="26" x2="160" y2="216" className="stroke-border" strokeWidth="2" />
              <line
                x1="160"
                y1="26"
                x2="160"
                y2="216"
                className="stroke-destructive/60"
                strokeDasharray="5 6"
                strokeWidth="2"
              />
              {result.modulation === "qpsk" && (
                <line
                  x1="34"
                  y1="130"
                  x2="286"
                  y2="130"
                  className="stroke-destructive/60"
                  strokeDasharray="5 6"
                  strokeWidth="2"
                />
              )}
              {constellationPoints.map((point) => (
                <g key={`${point.x}-${point.y}`}>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={noiseRadius}
                    className="fill-primary/10 stroke-primary/30"
                    strokeWidth="2"
                  />
                  <circle cx={point.x} cy={point.y} r="7" className="fill-primary" />
                  <text x={point.x + 11} y={point.y - 11} className="fill-muted-foreground text-[12px]">
                    {point.label}
                  </text>
                </g>
              ))}
              <text x="40" y="240" className="fill-muted-foreground text-[12px]">
                cloud overlap at low Eb/N0 means likely errors
              </text>
            </svg>
          </div>

          <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <span className="text-muted-foreground text-xs">Noise cloud radius</span>
              <p className="text-foreground font-semibold">shrinks as Eb/N0 rises</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Error mechanism</span>
              <p className="text-foreground font-semibold">noise crosses a decision boundary</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
