"use client";

import type {
  ClimbPerformanceResult,
  GlidePerformanceResult,
  TimeToClimbResult,
} from "@packages/backend/tools/logic/climb-descent-performance";
import { calculateClimbPerformance } from "@packages/backend/tools/logic/climb-descent-performance";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";

interface ClimbDescentVisualizationProps {
  climb: ClimbPerformanceResult;
  glide: GlidePerformanceResult;
  timeToClimb: TimeToClimbResult;
}

type ClimbGeometryPoint = {
  distanceKm: number;
  climbAltitude: number;
};

type GlideGeometryPoint = {
  distanceKm: number;
  glideAltitude: number;
};

type RatePoint = {
  speed: number;
  rate: number;
  isCurrent?: boolean;
};

const climbChartConfig = {
  rate: {
    label: "Rate of climb",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const climbGeometryChartConfig = {
  climbAltitude: {
    label: "Climb path",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const glideGeometryChartConfig = {
  glideAltitude: {
    label: "Glide path",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

type TooltipPayload<T> = Array<{
  payload?: T;
}>;

function ClimbPathTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload<ClimbGeometryPoint> }) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <ChartHoverTooltip
      lines={[`Distance ${point.distanceKm.toFixed(2)} km`, `Altitude ${point.climbAltitude.toFixed(0)} m`]}
      title="Climb path"
    />
  );
}

function GlidePathTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload<GlideGeometryPoint> }) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <ChartHoverTooltip
      lines={[`Distance ${point.distanceKm.toFixed(2)} km`, `Altitude ${point.glideAltitude.toFixed(0)} m`]}
      title="Glide path"
    />
  );
}

function RateTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload<RatePoint> }) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <ChartHoverTooltip
      lines={[`Airspeed ${point.speed.toFixed(1)} m/s`, `ROC ${point.rate.toFixed(2)} m/s`]}
      title={point.isCurrent ? "Current climb point" : "Rate of climb"}
    />
  );
}

export function ClimbDescentVisualization({ climb, glide, timeToClimb }: ClimbDescentVisualizationProps) {
  const currentSpeed = Number(climb.trueAirspeedMps.toFixed(1));
  const currentRate = Number(climb.rateOfClimbMps.toFixed(2));
  const rawSensitivityData: RatePoint[] = Array.from({ length: 42 }, (_, index) => {
    const speed = 30 + (index / 41) * 110;
    const result = calculateClimbPerformance({
      thrustN: climb.thrustN,
      dragN: climb.dragN,
      trueAirspeedMps: speed,
      weightN: climb.weightN,
    });
    return {
      speed: Number(speed.toFixed(1)),
      rate: Number(result.rateOfClimbMps.toFixed(2)),
    };
  });
  const sensitivityStep = rawSensitivityData.length > 1 ? rawSensitivityData[1].speed - rawSensitivityData[0].speed : 1;
  const sensitivityData = [
    ...rawSensitivityData.filter((point) => Math.abs(point.speed - currentSpeed) > sensitivityStep * 0.45),
    { speed: currentSpeed, rate: currentRate, isCurrent: true },
  ].sort((a, b) => a.speed - b.speed);

  const climbHorizontalSpeedMps = Math.sqrt(
    Math.max(0, climb.trueAirspeedMps * climb.trueAirspeedMps - climb.rateOfClimbMps * climb.rateOfClimbMps),
  );
  const climbDistanceKm = (climbHorizontalSpeedMps * timeToClimb.timeSeconds) / 1000;
  const climbGeometryData: ClimbGeometryPoint[] = Array.from({ length: 48 }, (_, index) => {
    const fraction = index / 47;
    return {
      distanceKm: Number((climbDistanceKm * fraction).toFixed(2)),
      climbAltitude: Number((timeToClimb.altitudeGainM * fraction).toFixed(1)),
    };
  });
  const glideGeometryData: GlideGeometryPoint[] = Array.from({ length: 48 }, (_, index) => {
    const fraction = index / 47;
    return {
      distanceKm: Number((glide.glideDistanceKm * fraction).toFixed(2)),
      glideAltitude: Number((glide.altitudeM * (1 - fraction)).toFixed(1)),
    };
  });

  return (
    <section className="border-border bg-card min-w-0 rounded-lg border p-6 shadow-lg">
      <div className="space-y-6">
        <section className="min-w-0 space-y-4">
          <div>
            <h3 className="text-foreground text-xl font-semibold">Flight-path geometry</h3>
            <p className="text-muted-foreground mt-2 text-sm">
              Climb and glide use different reference distances, so each path is shown on its own axis.
            </p>
          </div>

          <div className="grid min-w-0 gap-6 xl:grid-cols-2">
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-3 text-sm">
                <p className="text-foreground font-semibold">Climb path</p>
                <p className="text-muted-foreground">
                  endpoint {climbDistanceKm.toFixed(2)} km, {timeToClimb.altitudeGainM.toFixed(0)} m
                </p>
              </div>

              <div className="relative min-w-0">
                <ChartContainer
                  config={climbGeometryChartConfig}
                  className="[aspect-ratio:auto] h-[300px] w-full max-w-full min-w-0 overflow-hidden"
                >
                  <LineChart
                    accessibilityLayer
                    data={climbGeometryData}
                    margin={{ top: 16, right: 18, bottom: 30, left: 8 }}
                  >
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="distanceKm"
                      type="number"
                      domain={[0, Math.max(climbDistanceKm, 0.1)]}
                      tickLine={false}
                      axisLine={false}
                      tickMargin={10}
                      tickFormatter={(value) => Number(value).toFixed(1)}
                      label={{
                        value: "Horizontal distance (km)",
                        position: "insideBottom",
                        offset: -14,
                        fill: "var(--muted-foreground)",
                      }}
                    />
                    <YAxis
                      type="number"
                      domain={[0, Math.max(timeToClimb.altitudeGainM, 1)]}
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      width={52}
                      tickFormatter={(value) => Number(value).toFixed(0)}
                      label={{
                        value: "Altitude (m)",
                        angle: -90,
                        position: "insideLeft",
                        offset: 4,
                        fill: "var(--muted-foreground)",
                      }}
                    />
                    <ChartTooltip
                      content={<ClimbPathTooltip />}
                      cursor={{ stroke: "var(--border)", strokeDasharray: "4 4", strokeWidth: 1 }}
                      isAnimationActive={false}
                    />
                    <ReferenceLine y={0} stroke="var(--border)" />
                    <Line
                      type="linear"
                      dataKey="climbAltitude"
                      stroke="var(--color-climbAltitude)"
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 4 }}
                      isAnimationActive={false}
                    />
                    <ReferenceDot
                      x={climbDistanceKm}
                      y={timeToClimb.altitudeGainM}
                      r={5}
                      fill="var(--background)"
                      stroke="var(--color-climbAltitude)"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ChartContainer>
              </div>

              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <div className="text-muted-foreground text-xs">Rate of climb</div>
                  <div className="text-foreground mt-1 font-semibold">
                    {climb.rateOfClimbMps.toFixed(2)} m/s · {climb.rateOfClimbFpm.toFixed(0)} ft/min
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs">Climb angle</div>
                  <div className="text-foreground mt-1 font-semibold">{climb.climbAngleDeg.toFixed(2)} deg</div>
                </div>
              </div>
            </div>

            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-3 text-sm">
                <p className="text-foreground font-semibold">Glide path</p>
                <p className="text-muted-foreground">touchdown {glide.glideDistanceKm.toFixed(2)} km from start</p>
              </div>

              <div className="relative min-w-0">
                <ChartContainer
                  config={glideGeometryChartConfig}
                  className="[aspect-ratio:auto] h-[300px] w-full max-w-full min-w-0 overflow-hidden"
                >
                  <LineChart
                    accessibilityLayer
                    data={glideGeometryData}
                    margin={{ top: 16, right: 18, bottom: 30, left: 8 }}
                  >
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="distanceKm"
                      type="number"
                      domain={[0, Math.max(glide.glideDistanceKm, 0.1)]}
                      tickLine={false}
                      axisLine={false}
                      tickMargin={10}
                      tickFormatter={(value) => Number(value).toFixed(0)}
                      label={{
                        value: "Horizontal distance (km)",
                        position: "insideBottom",
                        offset: -14,
                        fill: "var(--muted-foreground)",
                      }}
                    />
                    <YAxis
                      type="number"
                      domain={[0, Math.max(glide.altitudeM, 1)]}
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      width={52}
                      tickFormatter={(value) => Number(value).toFixed(0)}
                      label={{
                        value: "Altitude (m)",
                        angle: -90,
                        position: "insideLeft",
                        offset: 4,
                        fill: "var(--muted-foreground)",
                      }}
                    />
                    <ChartTooltip
                      content={<GlidePathTooltip />}
                      cursor={{ stroke: "var(--border)", strokeDasharray: "4 4", strokeWidth: 1 }}
                      isAnimationActive={false}
                    />
                    <ReferenceLine y={0} stroke="var(--border)" />
                    <Line
                      type="linear"
                      dataKey="glideAltitude"
                      stroke="var(--color-glideAltitude)"
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 4 }}
                      isAnimationActive={false}
                    />
                    <ReferenceDot
                      x={glide.glideDistanceKm}
                      y={0}
                      r={5}
                      fill="var(--background)"
                      stroke="var(--color-glideAltitude)"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ChartContainer>
              </div>

              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <div className="text-muted-foreground text-xs">Sink rate</div>
                  <div className="text-foreground mt-1 font-semibold">
                    {glide.sinkRateMps === null
                      ? "N/A"
                      : `${glide.sinkRateMps.toFixed(2)} m/s · ${glide.sinkRateFpm?.toFixed(0) ?? "N/A"} ft/min`}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs">Glide angle</div>
                  <div className="text-foreground mt-1 font-semibold">{glide.glideAngleDeg.toFixed(2)} deg</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="min-w-0 space-y-3 border-t pt-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h3 className="text-foreground text-sm font-semibold">Rate of climb sensitivity</h3>
            <p className="text-muted-foreground text-sm">Current speed {currentSpeed.toFixed(1)} m/s</p>
          </div>

          <div className="relative min-w-0">
            <ChartContainer
              config={climbChartConfig}
              className="[aspect-ratio:auto] h-[290px] w-full max-w-full min-w-0 overflow-hidden"
            >
              <LineChart
                accessibilityLayer
                data={sensitivityData}
                margin={{ top: 16, right: 24, bottom: 24, left: 10 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="speed"
                  type="number"
                  domain={["dataMin", "dataMax"]}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  label={{ value: "Airspeed (m/s)", position: "insideBottom", offset: -10 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  tickFormatter={(value) => `${Number(value).toFixed(0)}`}
                  label={{
                    value: "ROC (m/s)",
                    angle: -90,
                    position: "insideLeft",
                    offset: 4,
                    fill: "var(--muted-foreground)",
                  }}
                />
                <ReferenceLine
                  x={currentSpeed}
                  stroke="var(--muted-foreground)"
                  strokeDasharray="4 5"
                  ifOverflow="extendDomain"
                />
                <ChartTooltip
                  content={<RateTooltip />}
                  cursor={{ stroke: "var(--border)", strokeDasharray: "4 4", strokeWidth: 1 }}
                  isAnimationActive={false}
                />
                <Line
                  type="linear"
                  dataKey="rate"
                  stroke="var(--color-rate)"
                  strokeWidth={3}
                  dot={({ payload, cx, cy }) =>
                    payload?.isCurrent ? (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={5}
                        fill="var(--background)"
                        stroke="var(--color-rate)"
                        strokeWidth={2}
                      />
                    ) : (
                      <g />
                    )
                  }
                  activeDot={{ r: 5, stroke: "var(--background)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ChartContainer>
          </div>
        </section>
      </div>
    </section>
  );
}

function ChartHoverTooltip({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div
      className="border-border/70 bg-background pointer-events-none min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg"
      role="status"
    >
      <p className="text-foreground font-semibold">{title}</p>
      {lines.map((line) => (
        <p key={line} className="text-muted-foreground mt-1">
          {line}
        </p>
      ))}
    </div>
  );
}
