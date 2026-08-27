"use client";

import type {
  LandingGroundRollResult,
  RunwayMarginResult,
  TakeoffGroundRollResult,
} from "@packages/backend/tools/logic/takeoff-landing-distance";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";

interface TakeoffLandingVisualizationProps {
  takeoff: TakeoffGroundRollResult;
  landing: LandingGroundRollResult;
  takeoffMargin: RunwayMarginResult;
  landingMargin: RunwayMarginResult;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

const liftoffChartConfig = {
  distanceM: {
    label: "Takeoff distance",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export function TakeoffLandingVisualization({
  takeoff,
  landing,
  takeoffMargin,
  landingMargin,
}: TakeoffLandingVisualizationProps) {
  const runwayLength = Math.max(takeoffMargin.availableRunwayM, takeoff.requiredRunwayM, landing.requiredRunwayM);
  const takeoffPercent = clamp(takeoff.requiredRunwayM / runwayLength, 0, 1);
  const landingPercent = clamp(landing.requiredRunwayM / runwayLength, 0, 1);
  const takeoffRollPercent = clamp(takeoff.groundRollM / runwayLength, 0, 1);
  const landingRollPercent = clamp(landing.groundRollM / runwayLength, 0, 1);
  const speedCurve = Array.from({ length: 64 }, (_, index) => {
    const factor = 0.95 + (index / 63) * 0.5;
    const distance = (takeoff.stallSpeedMps * factor) ** 2 / (2 * takeoff.averageAccelerationMps2);
    return {
      liftoffFactor: Number(factor.toFixed(3)),
      distanceM: Number(distance.toFixed(0)),
    };
  });
  const liftoffFactor = takeoff.liftoffSpeedMps / takeoff.stallSpeedMps;
  const chartMax = Math.max(runwayLength, ...speedCurve.map((point) => point.distanceM), takeoff.requiredRunwayM);

  return (
    <div className="grid min-w-0 gap-5">
      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
        <div className="min-w-0">
          <svg
            aria-label="Runway takeoff and landing distance visualization"
            className="block aspect-[720/440] h-auto w-full max-w-full min-w-0"
            role="img"
            viewBox="0 0 720 440"
          >
            <text x="72" y="82" className="fill-foreground text-[18px] font-semibold">
              Available runway and required segments
            </text>
            <rect x="80" y="168" width="560" height="62" rx="10" className="fill-default stroke-border" />
            <line
              x1="110"
              y1="199"
              x2="610"
              y2="199"
              className="stroke-border"
              strokeDasharray="18 14"
              strokeWidth="4"
            />
            <rect x="80" y="248" width="560" height="16" rx="8" className="fill-muted" />
            <rect x="80" y="248" width={560 * takeoffPercent} height="16" rx="8" className="fill-primary" />
            <rect x="80" y="280" width="560" height="16" rx="8" className="fill-muted" />
            <rect x="80" y="280" width={560 * landingPercent} height="16" rx="8" className="fill-secondary" />
            <line
              x1={80 + 560 * takeoffRollPercent}
              y1="240"
              x2={80 + 560 * takeoffRollPercent}
              y2="272"
              className="stroke-foreground"
            />
            <line
              x1={80 + 560 * landingRollPercent}
              y1="272"
              x2={80 + 560 * landingRollPercent}
              y2="304"
              className="stroke-foreground"
            />
            <path d="M98 184 L124 170 L124 198 Z" className="fill-primary/60 stroke-primary" />
            <path d="M596 184 L622 170 L622 198 Z" className="fill-secondary/60 stroke-secondary" />
            <text x="80" y="326" className="fill-muted-foreground text-[12px]">
              runway scale: {runwayLength.toFixed(0)} m
            </text>
            <text x="80" y="358" className="fill-foreground text-[28px] font-bold">
              {takeoff.requiredRunwayM.toFixed(0)} m takeoff
            </text>
            <text x="380" y="358" className="fill-foreground text-[28px] font-bold">
              {landing.requiredRunwayM.toFixed(0)} m landing
            </text>
          </svg>
        </div>

        <div className="min-w-0 space-y-5">
          <h3 className="text-foreground text-xl font-semibold break-words">
            Speed errors square into distance errors
          </h3>
          <p className="text-muted-foreground text-sm leading-6">
            Ground roll follows \(s = V^2 / 2a\), so a small increase in liftoff or touchdown speed produces a larger
            increase in distance.
          </p>

          <div className="min-w-0">
            <ChartContainer
              config={liftoffChartConfig}
              className="[aspect-ratio:auto] h-[280px] w-full max-w-full min-w-0"
            >
              <LineChart accessibilityLayer data={speedCurve} margin={{ top: 18, right: 16, bottom: 30, left: 8 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 5" />
                <XAxis
                  dataKey="liftoffFactor"
                  type="number"
                  domain={[0.95, 1.45]}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${Number(value).toFixed(2)} Vs`}
                  label={{ value: "Liftoff speed factor", position: "insideBottom", offset: -12 }}
                />
                <YAxis
                  domain={[0, Math.ceil(chartMax / 500) * 500]}
                  tickLine={false}
                  axisLine={false}
                  width={62}
                  tickFormatter={(value) => `${Number(value).toLocaleString()} m`}
                />
                <ReferenceLine
                  x={liftoffFactor}
                  stroke="var(--foreground)"
                  strokeDasharray="4 5"
                  strokeOpacity={0.55}
                />
                <ReferenceDot
                  x={liftoffFactor}
                  y={takeoff.groundRollM}
                  r={5}
                  fill="var(--background)"
                  stroke="var(--color-distanceM)"
                  strokeWidth={2.5}
                />
                <ChartTooltip
                  cursor={{ stroke: "var(--border)", strokeDasharray: "4 5" }}
                  content={
                    <ChartTooltipContent
                      formatter={(value) => [`${Number(value).toLocaleString()} m`, "Ground roll"]}
                      labelFormatter={(label) => `${Number(label).toFixed(3)} Vs`}
                    />
                  }
                />
                <Line
                  type="monotone"
                  dataKey="distanceM"
                  name="Ground roll"
                  stroke="var(--color-distanceM)"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ChartContainer>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-3">
            <div className="min-w-0">
              <div className="text-muted-foreground text-xs">Liftoff speed</div>
              <div className="text-foreground mt-1 text-lg font-semibold break-words">
                {takeoff.liftoffSpeedMps.toFixed(1)} m/s
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-muted-foreground text-xs">Touchdown speed</div>
              <div className="text-foreground mt-1 text-lg font-semibold break-words">
                {landing.touchdownSpeedMps.toFixed(1)} m/s
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-muted-foreground text-xs">Takeoff status</div>
              <div className="text-foreground mt-1 text-lg font-semibold break-words">
                {takeoffMargin.isSufficient ? "Enough" : "Short"}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-muted-foreground text-xs">Landing status</div>
              <div className="text-foreground mt-1 text-lg font-semibold break-words">
                {landingMargin.isSufficient ? "Enough" : "Short"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
