"use client";

import type { DensityAltitudeResult, WindCorrectionResult } from "@packages/backend/tools/logic/e6b-flight-computer";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@packages/ui/components/ui/chart";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine, XAxis, YAxis } from "recharts";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

interface E6BVisualizationProps {
  wind: WindCorrectionResult;
  densityAltitude: DensityAltitudeResult;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function vectorFromHeading(headingDeg: number, length: number) {
  const radians = (headingDeg - 90) * (Math.PI / 180);
  return {
    x: Math.cos(radians) * length,
    y: Math.sin(radians) * length,
  };
}

const altitudeChartConfig = {
  pressure: {
    label: "Pressure altitude",
    color: "hsl(var(--primary))",
  },
  density: {
    label: "Density altitude",
    color: "hsl(var(--secondary))",
  },
} satisfies ChartConfig;

export function E6BVisualization({ wind, densityAltitude }: E6BVisualizationProps) {
  const center = { x: 230, y: 220 };
  const airVector = vectorFromHeading(wind.trueHeadingDeg, 150);
  const groundVector = vectorFromHeading(
    wind.trueCourseDeg,
    150 * clamp(wind.groundSpeedKt / wind.trueAirspeedKt, 0.25, 1.5),
  );
  const windToDirection = (wind.windDirectionFromDeg + 180) % 360;
  const windVector = vectorFromHeading(windToDirection, 150 * clamp(wind.windSpeedKt / wind.trueAirspeedKt, 0, 0.8));
  const densityDeltaFt = densityAltitude.densityAltitudeFt - densityAltitude.pressureAltitudeFt;
  const altitudeChartData = [
    {
      label: "Pressure altitude",
      altitudeFt: Math.round(densityAltitude.pressureAltitudeFt),
      display: `${densityAltitude.pressureAltitudeFt.toFixed(0)} ft`,
      fill: "var(--color-pressure)",
    },
    {
      label: "Density altitude",
      altitudeFt: Math.round(densityAltitude.densityAltitudeFt),
      display: `${densityAltitude.densityAltitudeFt.toFixed(0)} ft`,
      fill: "var(--color-density)",
    },
  ];
  const altitudeMin = Math.min(0, densityAltitude.pressureAltitudeFt, densityAltitude.densityAltitudeFt);
  const altitudeMax = Math.max(densityAltitude.pressureAltitudeFt, densityAltitude.densityAltitudeFt);
  const altitudePadding = Math.max(500, (altitudeMax - altitudeMin) * 0.18);
  const altitudeDomain: [number, number] = [
    Math.floor((altitudeMin - altitudePadding) / 500) * 500,
    Math.ceil((altitudeMax + altitudePadding) / 500) * 500,
  ];

  return (
    <div className="min-w-0 overflow-hidden">
      <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
        <div className="min-h-[440px] p-4 sm:p-6">
          <svg
            aria-label="E6B wind triangle visualization"
            className="h-full min-h-[400px] w-full"
            role="img"
            viewBox="0 0 720 440"
          >
            <defs>
              <ToolArrowMarker id="e6b-primary-arrow" size="heavy" className="fill-primary" />
              <ToolArrowMarker id="e6b-secondary-arrow" size="heavy" className="fill-secondary" />
            </defs>
            <rect x="28" y="34" width="664" height="356" rx="20" className="fill-background/80 stroke-border" />
            <circle cx={center.x} cy={center.y} r="150" className="fill-default stroke-border" />
            <circle cx={center.x} cy={center.y} r="86" className="stroke-border/70 fill-none" strokeDasharray="6 8" />
            <line x1={center.x} y1="70" x2={center.x} y2="370" className="stroke-border/70" />
            <line x1="80" y1={center.y} x2="380" y2={center.y} className="stroke-border/70" />
            <text x={center.x} y="62" textAnchor="middle" className="fill-muted-foreground text-[12px]">
              N
            </text>
            <ToolArrowLine
              fromX={center.x}
              fromY={center.y}
              toX={center.x + groundVector.x}
              toY={center.y + groundVector.y}
              markerId="e6b-primary-arrow"
              size="heavy"
              className="stroke-primary"
              strokeWidth="5"
            />
            <ToolArrowLine
              fromX={center.x}
              fromY={center.y}
              toX={center.x + airVector.x}
              toY={center.y + airVector.y}
              markerId="e6b-secondary-arrow"
              size="heavy"
              className="stroke-secondary"
              strokeWidth="5"
            />
            <ToolArrowLine
              fromX={center.x + airVector.x}
              fromY={center.y + airVector.y}
              toX={center.x + airVector.x + windVector.x}
              toY={center.y + airVector.y + windVector.y}
              markerId="e6b-primary-arrow"
              size="heavy"
              className="stroke-muted-foreground"
              strokeWidth="4"
            />
            <text x="430" y="118" className="fill-foreground text-[26px] font-bold">
              {wind.trueHeadingDeg.toFixed(1)}°
            </text>
            <text x="430" y="142" className="fill-muted-foreground text-[13px]">
              heading for {wind.trueCourseDeg.toFixed(0)}° course
            </text>
            <text x="430" y="198" className="fill-foreground text-[26px] font-bold">
              {wind.groundSpeedKt.toFixed(1)} kt
            </text>
            <text x="430" y="222" className="fill-muted-foreground text-[13px]">
              wind from {wind.windDirectionFromDeg.toFixed(0)}° at {wind.windSpeedKt.toFixed(0)} kt
            </text>
            <text x="86" y="394" className="fill-primary text-[12px] font-semibold">
              ground track
            </text>
            <text x="190" y="394" className="fill-secondary text-[12px] font-semibold">
              aircraft heading
            </text>
          </svg>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <h3 className="text-foreground text-xl font-semibold">Hotter-than-ISA air raises the effective altitude</h3>
          <p className="text-muted-foreground text-sm leading-6">
            The quick E6B approximation uses ISA temperature at pressure altitude and adds about 120 ft for each degree
            Celsius above standard.
          </p>

          <div>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <p className="text-foreground text-sm font-semibold">Altitude comparison</p>
              <p className="text-foreground text-sm font-semibold">
                {densityDeltaFt >= 0 ? "+" : ""}
                {densityDeltaFt.toFixed(0)} ft correction
              </p>
            </div>

            <ChartContainer
              config={altitudeChartConfig}
              className="h-[250px] w-full max-w-full min-w-0 overflow-hidden"
            >
              <BarChart
                accessibilityLayer
                data={altitudeChartData}
                layout="vertical"
                margin={{ top: 18, right: 54, bottom: 26, left: 8 }}
              >
                <CartesianGrid horizontal={false} strokeDasharray="3 5" />
                <XAxis
                  type="number"
                  domain={altitudeDomain}
                  tickFormatter={(value) => `${Number(value).toLocaleString()} ft`}
                  tickLine={false}
                />
                <YAxis dataKey="label" type="category" width={112} tickLine={false} axisLine={false} />
                <ReferenceLine
                  x={densityAltitude.pressureAltitudeFt}
                  stroke="var(--color-pressure)"
                  strokeDasharray="4 4"
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      formatter={(value) => [`${Number(value).toLocaleString()} ft`, "Altitude"]}
                      labelKey="label"
                    />
                  }
                />
                <Bar dataKey="altitudeFt" radius={6} barSize={24}>
                  {altitudeChartData.map((entry) => (
                    <Cell key={entry.label} fill={entry.fill} />
                  ))}
                  <LabelList dataKey="display" position="right" className="fill-foreground" fontSize={12} />
                </Bar>
              </BarChart>
            </ChartContainer>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-muted-foreground text-xs">ISA temp</div>
              <div className="text-foreground mt-1 text-lg font-semibold">
                {densityAltitude.isaTemperatureC.toFixed(1)}°C
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">ISA deviation</div>
              <div className="text-foreground mt-1 text-lg font-semibold">
                {densityAltitude.isaDeviationC.toFixed(1)}°C
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Crosswind</div>
              <div className="text-foreground mt-1 text-lg font-semibold">
                {wind.crosswindComponentKt.toFixed(1)} kt
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Headwind</div>
              <div className="text-foreground mt-1 text-lg font-semibold">{wind.headwindComponentKt.toFixed(1)} kt</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
