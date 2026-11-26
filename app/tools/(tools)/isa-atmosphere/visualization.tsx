"use client";

import { Line, LineChart, ReferenceDot, XAxis, YAxis, CartesianGrid } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@packages/ui/components/ui/chart";
import {
  ATMOSPHERE_MODELS,
  ISA_LAYERS,
  calculateIsaFromAltitude,
  geopotentialToGeometric,
  type AtmosphereModel,
  type IsaResult,
} from "@packages/backend/tools/logic/isa-atmosphere";

const chartConfig = { temperature: { label: "Temperature (K)", color: "var(--chart-1)" } };
// The two immutable profiles are shared by renders, including tooltip updates.
// All formula boundaries are explicit samples; a selected state costs one lookup.
const profiles = new Map<AtmosphereModel, { altitudeKm: number; temperature: number }[]>();
function profile(model: AtmosphereModel) {
  const cached = profiles.get(model);
  if (cached) return cached;
  const max = ATMOSPHERE_MODELS[model].maxAltitude;
  const heights = new Set([
    ...Array.from({ length: 201 }, (_, i) => (i * max) / 200),
    ...ISA_LAYERS.map((l) => geopotentialToGeometric(l.baseAltitude)),
    80000,
    86000,
    ...(model === "ussa1976" ? [91000, 110000, 120000, 150000, 500000] : []),
  ]);
  const points = [...heights]
    .sort((a, b) => a - b)
    .map((altitude) => ({
      altitudeKm: altitude / 1000,
      temperature: calculateIsaFromAltitude(altitude, model).temperature,
    }));
  profiles.set(model, points);
  return points;
}

export default function Visualization({ model, result }: { model: AtmosphereModel; result: IsaResult }) {
  const maxKm = ATMOSPHERE_MODELS[model].maxAltitude / 1000;
  return (
    <div className="min-w-0">
      <ChartContainer config={chartConfig} className="h-[440px] min-h-0 w-full">
        <LineChart
          data={profile(model)}
          layout="vertical"
          margin={{ top: 12, right: 18, bottom: 24, left: 8 }}
          accessibilityLayer
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            type="number"
            dataKey="temperature"
            domain={model === "isa" ? [180, 300] : [150, 1050]}
            tickCount={5}
            label={{ value: "Kinetic temperature (K)", position: "bottom", offset: 8 }}
          />
          {/* Vertical layout starts the Y scale at the top; reverse it so altitude increases upward. */}
          <YAxis
            reversed
            type="number"
            dataKey="altitudeKm"
            domain={[0, maxKm]}
            width={58}
            label={{ value: "Geometric km", angle: -90, position: "insideLeft", offset: 4 }}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                hideLabel
                formatter={(value, _name, item) => (
                  <div className="grid gap-1">
                    <span>{Number(item.payload.altitudeKm).toFixed(2)} km geometric</span>
                    <span>{Number(value).toFixed(2)} K</span>
                  </div>
                )}
              />
            }
          />
          <Line
            dataKey="temperature"
            type="linear"
            stroke="var(--color-temperature)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <ReferenceDot
            x={result.temperature}
            y={result.altitude / 1000}
            r={5}
            fill="var(--color-temperature)"
            stroke="var(--background)"
          />
        </LineChart>
      </ChartContainer>
      <p className="text-muted-foreground text-sm">
        {ATMOSPHERE_MODELS[model].label} · 0–{maxKm} km
      </p>
    </div>
  );
}
