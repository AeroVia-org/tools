"use client";

import { calculateShannonCapacity, type ShannonCapacityResult } from "@packages/backend/tools/logic/shannon-capacity";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";

type CapacityCurvePoint = {
  snrDb: number;
  spectralEfficiency: number;
  capacityMbps: number;
  ebN0Db: number;
  label: string;
};

type BandwidthPoint = {
  multiplier: number;
  bandwidthMHz: number;
  capacityMbps: number;
};

const chartConfig = {
  spectralEfficiency: {
    label: "Spectral efficiency",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

function buildCapacityCurve(result: ShannonCapacityResult): CapacityCurvePoint[] {
  const minimumSnr = Math.min(-10, Math.floor(result.snrDb - 10));
  const maximumSnr = Math.max(30, Math.ceil(result.snrDb + 10));
  const points: CapacityCurvePoint[] = [];

  for (let snrDb = minimumSnr; snrDb <= maximumSnr; snrDb += 1) {
    const point = calculateShannonCapacity({
      bandwidthHz: result.bandwidthHz,
      snrDb,
    });

    points.push({
      snrDb,
      spectralEfficiency: point.spectralEfficiencyBpsPerHz,
      capacityMbps: point.capacityMbps,
      ebN0Db: point.requiredEbN0Db,
      label: `${snrDb} dB SNR`,
    });
  }

  return points;
}

function buildBandwidthPoints(result: ShannonCapacityResult): BandwidthPoint[] {
  return [0.25, 0.5, 1, 2, 4].map((multiplier) => {
    const bandwidthHz = result.bandwidthHz * multiplier;
    const point = calculateShannonCapacity({
      bandwidthHz,
      snrDb: result.snrDb,
    });

    return {
      multiplier,
      bandwidthMHz: bandwidthHz / 1e6,
      capacityMbps: point.capacityMbps,
    };
  });
}

type CapacityTooltipPayload = Array<{
  payload?: CapacityCurvePoint;
}>;

function CapacityTooltip({ active, payload }: { active?: boolean; payload?: CapacityTooltipPayload }) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div className="border-border/70 bg-background min-w-48 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">{point.label}</p>
      <p className="text-foreground mt-1 font-mono text-sm font-semibold tabular-nums">
        {format(point.spectralEfficiency, 3)} bits/s/Hz
      </p>
      <p className="text-muted-foreground mt-1">{format(point.capacityMbps, 3)} Mbps at current bandwidth</p>
      <p className="text-muted-foreground">Eb/N0 {format(point.ebN0Db, 2)} dB at the limit</p>
    </div>
  );
}

export default function Visualization({ result }: { result: ShannonCapacityResult }) {
  const capacityCurve = buildCapacityCurve(result);
  const bandwidthPoints = buildBandwidthPoints(result);
  const currentPoint: CapacityCurvePoint = {
    snrDb: result.snrDb,
    spectralEfficiency: result.spectralEfficiencyBpsPerHz,
    capacityMbps: result.capacityMbps,
    ebN0Db: result.requiredEbN0Db,
    label: "Current link",
  };
  const maxBandwidthCapacity = Math.max(...bandwidthPoints.map((point) => point.capacityMbps));
  const bitsPerHzLabel = `${format(result.spectralEfficiencyBpsPerHz, 3)} b/s/Hz`;
  const bandwidthLabel = `${format(result.bandwidthHz / 1e6, 3)} MHz`;

  return (
    <div className="grid gap-5">
      <p className="text-muted-foreground text-sm">
        The curve shows the logarithmic SNR payoff; the bandwidth strip shows why wider channels scale capacity
        directly.
      </p>
      <div className="grid min-w-0 gap-6">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 text-sm">
            <p className="text-foreground font-semibold">Spectral efficiency limit</p>
            <p className="text-muted-foreground">capacity per hertz vs received SNR</p>
          </div>

          <div className="relative">
            <ChartContainer
              config={chartConfig}
              className="[aspect-ratio:auto] h-[390px] w-full max-w-full min-w-0 overflow-hidden"
            >
              <LineChart data={capacityCurve} margin={{ top: 18, right: 24, bottom: 28, left: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="snrDb"
                  type="number"
                  domain={[capacityCurve[0]?.snrDb ?? -10, capacityCurve[capacityCurve.length - 1]?.snrDb ?? 30]}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  unit=" dB"
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={58}
                  tickFormatter={(value) => format(Number(value), 1)}
                />
                <ReferenceLine x={result.snrDb} stroke="var(--chart-2)" strokeDasharray="5 5" strokeWidth={2} />
                <ChartTooltip
                  content={<CapacityTooltip />}
                  cursor={{ stroke: "var(--border)", strokeDasharray: "4 4", strokeWidth: 1 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  name="Spectral efficiency"
                  dataKey="spectralEfficiency"
                  stroke="var(--color-spectralEfficiency)"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
                <ReferenceDot
                  x={currentPoint.snrDb}
                  y={currentPoint.spectralEfficiency}
                  r={7}
                  fill="var(--background)"
                  stroke="var(--chart-2)"
                  strokeWidth={3}
                />
              </LineChart>
            </ChartContainer>
          </div>
        </div>

        <div className="min-w-0">
          <svg
            viewBox="0 0 430 300"
            role="img"
            aria-label="Shannon capacity bandwidth and SNR relationship"
            className="h-[310px] w-full"
          >
            <line x1="54" y1="154" x2="374" y2="154" className="stroke-border" strokeDasharray="6 7" strokeWidth="2" />
            <path
              d="M 64 154 C 118 90 192 78 248 116 C 286 142 320 144 366 108"
              className="stroke-primary fill-none"
              strokeLinecap="round"
              strokeWidth="4"
            />
            <path
              d="M 64 188 C 126 188 178 184 230 174 C 284 164 326 148 366 130"
              className="stroke-secondary fill-none"
              strokeLinecap="round"
              strokeWidth="4"
              strokeDasharray="8 8"
            />
            <circle cx="248" cy="116" r="8" className="fill-primary" />
            <circle cx="248" cy="170" r="8" className="fill-secondary" />
            <text x="40" y="44" className="fill-muted-foreground text-[12px]">
              SNR raises bits/Hz, but with diminishing returns
            </text>
            <text x="40" y="62" className="fill-foreground text-[13px] font-semibold">
              {format(result.snrDb, 1)} dB gives {bitsPerHzLabel}
            </text>
            <text x="40" y="232" className="fill-muted-foreground text-[12px]">
              Bandwidth multiplies that efficiency directly
            </text>
            <text x="40" y="250" className="fill-foreground text-[13px] font-semibold">
              {bandwidthLabel} channel ceiling: {format(result.capacityMbps, 3)} Mbps
            </text>
            <text x="252" y="96" className="fill-primary text-[12px] font-semibold">
              SNR sets efficiency
            </text>
            <text x="268" y="194" className="fill-secondary text-[12px] font-semibold">
              bandwidth scales capacity
            </text>
          </svg>

          <div className="mt-5">
            <p className="text-foreground text-sm font-semibold">Bandwidth scaling at fixed SNR</p>
            <div className="mt-4 space-y-3">
              {bandwidthPoints.map((point) => (
                <div
                  key={point.multiplier}
                  className="grid grid-cols-[3.2rem_minmax(0,1fr)_5.8rem] items-center gap-3 text-sm"
                >
                  <span className="text-muted-foreground tabular-nums">{format(point.multiplier, 2)}x</span>
                  <div className="bg-default h-2 overflow-hidden rounded-full">
                    <div
                      className="bg-primary h-full rounded-full"
                      style={{ width: `${Math.max(5, (point.capacityMbps / maxBandwidthCapacity) * 100)}%` }}
                    />
                  </div>
                  <span className="text-foreground text-right font-semibold tabular-nums">
                    {format(point.capacityMbps, 2)} Mbps
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <span className="text-muted-foreground text-xs">Bandwidth</span>
              <p className="text-foreground font-semibold">{bandwidthLabel}</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Spectral efficiency</span>
              <p className="text-foreground font-semibold">{bitsPerHzLabel}</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Limit relationship</span>
              <p className="text-foreground font-semibold">C = B log2(1 + SNR)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
