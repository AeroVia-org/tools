"use client";

import type { ArrayPatternPoint, UniformLinearArrayResult } from "@packages/backend/tools/logic/antenna-array";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

interface AntennaArrayVisualizationProps {
  result: UniformLinearArrayResult;
}

type PatternChartPoint = {
  angleDeg: number;
  gainDb: number;
  rawGainDb: number;
  normalizedPower: number;
};

const MIN_GAIN_DB = -50;

const chartConfig = {
  gainDb: {
    label: "Normalized gain",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

function buildChartPoint(point: ArrayPatternPoint): PatternChartPoint {
  return {
    angleDeg: point.angleDeg,
    gainDb: Math.max(MIN_GAIN_DB, point.gainDb),
    rawGainDb: point.gainDb,
    normalizedPower: point.normalizedPower,
  };
}

function PatternTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    payload?: PatternChartPoint;
  }>;
}) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0]?.payload;
  if (!point) {
    return null;
  }

  return <TooltipContents point={point} />;
}

function TooltipContents({ point }: { point: PatternChartPoint }) {
  const gainLabel =
    point.rawGainDb <= MIN_GAIN_DB ? `< ${Math.abs(MIN_GAIN_DB)} dB` : `${format(point.rawGainDb, 2)} dB`;

  return (
    <div className="border-border/70 bg-background min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">{format(point.angleDeg, 1)} deg from broadside</p>
      <p className="text-foreground mt-1 font-mono text-sm font-semibold tabular-nums">{gainLabel}</p>
      <p className="text-muted-foreground mt-1">{format(point.normalizedPower * 100, 2)}% normalized power</p>
    </div>
  );
}

export function AntennaArrayVisualization({ result }: AntennaArrayVisualizationProps) {
  const chartData = result.pattern.map(buildChartPoint);
  const elementDisplayCount = Math.min(result.elementCount, 18);
  const elementXs = Array.from({ length: elementDisplayCount }, (_, index) =>
    elementDisplayCount === 1 ? 250 : 82 + (336 * index) / (elementDisplayCount - 1),
  );
  const steeringRad = result.steeringAngleDeg * (Math.PI / 180);
  const beamStartX = 250;
  const beamStartY = 250;
  const beamLength = 138;
  const beamEndX = beamStartX + beamLength * Math.sin(steeringRad);
  const beamEndY = beamStartY - beamLength * Math.cos(steeringRad);
  const phaseFrontCenterX = beamEndX + 10 * Math.sin(steeringRad);
  const phaseFrontCenterY = beamEndY - 10 * Math.cos(steeringRad);
  const phaseFrontOffset = 44;
  const phaseFrontX1 = phaseFrontCenterX - phaseFrontOffset * Math.cos(steeringRad);
  const phaseFrontY1 = phaseFrontCenterY - phaseFrontOffset * Math.sin(steeringRad);
  const phaseFrontX2 = phaseFrontCenterX + phaseFrontOffset * Math.cos(steeringRad);
  const phaseFrontY2 = phaseFrontCenterY + phaseFrontOffset * Math.sin(steeringRad);
  const gratingLobeText = result.hasVisibleGratingLobe
    ? "Spacing and scan can create visible grating lobes."
    : "No full-strength grating lobe is expected in the visible region.";

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          The sketch shows how element phase tilts the beam; the chart shows real sidelobes as gain peaks versus angle.
        </p>
        <p className="text-muted-foreground text-sm font-medium">
          {format(result.steeringAngleDeg, 1)} deg main beam, {format(result.approximateDirectivityDbi, 2)} dBi
        </p>
      </div>

      <div className="grid min-w-0 gap-6">
        <div className="min-h-[390px] min-w-0">
          <svg
            viewBox="0 0 500 370"
            role="img"
            aria-label="Uniform linear array beam steering sketch"
            className="h-full min-h-[325px] w-full"
          >
            <defs>
              <ToolArrowMarker id="array-beam-arrow" className="fill-primary" />
            </defs>

            <line x1="250" y1="250" x2="250" y2="62" className="stroke-border" strokeDasharray="6 7" strokeWidth="2" />
            <line
              x1="70"
              y1="250"
              x2="430"
              y2="250"
              className="stroke-foreground"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {elementXs.map((x, index) => (
              <g key={index}>
                <line
                  x1={format(x, 2)}
                  y1="238"
                  x2={format(x, 2)}
                  y2="262"
                  className="stroke-primary"
                  strokeWidth="3"
                />
                <circle cx={format(x, 2)} cy="250" r="5" className="fill-background stroke-primary" strokeWidth="3" />
                <line
                  x1={format(x, 2)}
                  y1={format(285, 2)}
                  x2={format(x, 2)}
                  y2={format(285 - 18 * Math.sin(steeringRad) * (index - (elementDisplayCount - 1) / 2), 2)}
                  className="stroke-secondary"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                />
              </g>
            ))}

            <ToolArrowLine
              fromX={250}
              fromY={250}
              toX={beamEndX}
              toY={beamEndY}
              markerId="array-beam-arrow"
              className="stroke-primary"
              strokeWidth="4"
            />
            <line
              x1={format(phaseFrontX1, 2)}
              y1={format(phaseFrontY1, 2)}
              x2={format(phaseFrontX2, 2)}
              y2={format(phaseFrontY2, 2)}
              className="stroke-secondary"
              strokeWidth="3"
              strokeLinecap="round"
            />

            <path
              d={`M 250 210 A 40 40 0 0 ${result.steeringAngleDeg >= 0 ? 1 : 0} ${format(
                250 + 40 * Math.sin(steeringRad),
                2,
              )} ${format(250 - 40 * Math.cos(steeringRad), 2)}`}
              className="stroke-muted-foreground fill-none"
              strokeDasharray="4 4"
              strokeWidth="2"
            />

            <text x="266" y="72" className="fill-muted-foreground text-[12px]">
              broadside
            </text>
            <text
              x={format(beamEndX + 12, 2)}
              y={format(beamEndY - 8, 2)}
              className="fill-primary text-[12px] font-semibold"
            >
              Steered beam
            </text>
            <text x="78" y="344" className="fill-muted-foreground text-[12px]">
              {result.elementCount} elements, d = {format(result.spacingWavelengths, 2)} lambda
            </text>
            <text x="78" y="360" className="fill-muted-foreground text-[12px]">
              Phase ramp: {format(result.progressivePhaseDeg, 1)} deg per element
            </text>
          </svg>
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 text-sm">
            <p className="text-foreground font-semibold">Normalized array factor</p>
            <p className="text-muted-foreground">0 dB is the main lobe peak</p>
          </div>

          <div className="relative">
            <ChartContainer
              config={chartConfig}
              className="[aspect-ratio:auto] h-[380px] w-full max-w-full min-w-0 overflow-hidden"
            >
              <LineChart data={chartData} margin={{ top: 18, right: 22, bottom: 28, left: 10 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="angleDeg"
                  type="number"
                  domain={[-90, 90]}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  unit=" deg"
                />
                <YAxis
                  domain={[MIN_GAIN_DB, 0]}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={(value) => `${format(Number(value), 0)} dB`}
                />
                <ChartTooltip
                  allowEscapeViewBox={{ x: true, y: true }}
                  content={<PatternTooltip />}
                  cursor={{ stroke: "var(--border)", strokeDasharray: "4 4" }}
                  isAnimationActive={false}
                  wrapperStyle={{ outline: "none", zIndex: 20 }}
                />
                <ReferenceLine y={-3} stroke="var(--border)" strokeDasharray="4 4" strokeWidth={2} />
                <ReferenceLine
                  x={result.steeringAngleDeg}
                  stroke="var(--chart-2)"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  name="Normalized gain"
                  dataKey="gainDb"
                  stroke="var(--color-gainDb)"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ChartContainer>
          </div>

          <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <span className="text-muted-foreground text-xs">-3 dB beamwidth</span>
              <p className="text-foreground font-semibold tabular-nums">
                {result.halfPowerBeamwidthDeg === null
                  ? "not resolved"
                  : `${format(result.halfPowerBeamwidthDeg, 2)} deg`}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">First-null beamwidth</span>
              <p className="text-foreground font-semibold tabular-nums">
                {result.firstNullBeamwidthDeg === null
                  ? "not resolved"
                  : `${format(result.firstNullBeamwidthDeg, 2)} deg`}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Visible grating lobes</span>
              <p className="text-foreground font-semibold">
                {result.hasVisibleGratingLobe ? "possible" : "not expected"}
              </p>
            </div>
          </div>

          <p className="text-muted-foreground mt-3 text-sm">{gratingLobeText}</p>
        </div>
      </div>
    </div>
  );
}
