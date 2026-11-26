"use client";

import { useToolUnits } from "../../components/use-tool-units";
import type { ServiceCeilingEstimatorResult } from "@packages/backend/tools/logic/service-ceiling-estimator";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { Plane } from "lucide-react";
import { Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";
import { ToolArrowMarker } from "../../components/tool-arrow";

const MPS_TO_FPM = 196.8503937007874;

type CeilingDatum = {
  altitudeM: number;
  altitudeFt: number;
  climbRateMps: number;
  climbRateFpm: number;
  label: string;
};

type CeilingTooltipPayload = Array<{
  payload?: CeilingDatum;
}>;

const chartConfig = {
  climbRateMps: {
    label: "Climb rate",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function buildDatum(result: ServiceCeilingEstimatorResult, altitudeM: number, label?: string): CeilingDatum {
  const climbRateMps = Math.max(0, result.seaLevelRateOfClimbMps - (result.climbRateLossPer1000m * altitudeM) / 1000);

  return {
    altitudeM,
    altitudeFt: altitudeM * 3.2808398950131,
    climbRateMps,
    climbRateFpm: climbRateMps * MPS_TO_FPM,
    label: label ?? `${format(altitudeM, 0)} m`,
  };
}

function CeilingTooltip({ active, payload }: { active?: boolean; payload?: CeilingTooltipPayload }) {
  const units = useToolUnits();
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div className="border-border/70 bg-background pointer-events-none min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">{point.label}</p>
      <p className="text-foreground mt-1 font-semibold tabular-nums">{units.format(point.climbRateMps, "m/s", 2)}</p>
      <p className="text-muted-foreground mt-1">
        {format(point.climbRateFpm, 0)} ft/min at {units.format(point.altitudeFt, "ft", 0)}
      </p>
    </div>
  );
}

export default function ServiceCeilingEstimatorVisualization({ result }: { result: ServiceCeilingEstimatorResult }) {
  const units = useToolUnits();
  const maxAltitudeM = result.absoluteCeilingM * 1.08;
  const altitudeStepM = maxAltitudeM / 48;
  const sampledAltitudes = Array.from({ length: 49 }, (_, index) => index * altitudeStepM);
  const chartData = [
    ...sampledAltitudes.filter(
      (altitudeM) =>
        Math.abs(altitudeM - result.serviceCeilingM) > altitudeStepM * 0.35 &&
        Math.abs(altitudeM - result.absoluteCeilingM) > altitudeStepM * 0.35,
    ),
    result.serviceCeilingM,
    result.absoluteCeilingM,
  ]
    .sort((a, b) => a - b)
    .map((altitudeM) =>
      buildDatum(
        result,
        altitudeM,
        altitudeM === result.serviceCeilingM
          ? "Service Ceiling"
          : altitudeM === result.absoluteCeilingM
            ? "Absolute Ceiling"
            : undefined,
      ),
    );
  const maxClimbRateMps = result.seaLevelRateOfClimbMps * 1.08;
  return (
    <div className="grid min-w-0 gap-5">
      <svg
        aria-label="Service ceiling with a small remaining climb rate below the absolute ceiling where climb rate reaches zero"
        className="block aspect-[660/250] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 660 250"
      >
        <defs>
          <ToolArrowMarker id="service-climb-arrow" className="fill-primary" />
        </defs>
        <line x1="108" x2="558" y1="218" y2="218" className="stroke-border" strokeWidth="3" />
        <line x1="108" x2="558" y1="132" y2="132" className="stroke-secondary" strokeDasharray="7 8" strokeWidth="2" />
        <line
          x1="108"
          x2="558"
          y1="48"
          y2="48"
          className="stroke-foreground/55"
          strokeDasharray="7 8"
          strokeWidth="2"
        />

        <path
          d="M 118 218 C 192 204 250 168 306 128 C 338 106 356 88 368.96 76.12"
          className="stroke-primary fill-none"
          markerEnd="url(#service-climb-arrow)"
          strokeLinecap="butt"
          strokeWidth="3"
        />
        <Plane
          x="278"
          y="104"
          width="48"
          height="48"
          color="var(--foreground)"
          fill="var(--background)"
          strokeWidth="2"
          transform="rotate(0 302 128)"
        />
        <text x="374" y="122" className="fill-secondary text-[17px] font-semibold">
          Service Ceiling
        </text>
        <text x="374" y="38" className="fill-foreground text-[16px] font-semibold">
          Absolute Ceiling (ROC = 0)
        </text>
        <text x="374" y="208" className="fill-muted-foreground text-[15px] font-semibold">
          Sea Level
        </text>
      </svg>

      <ChartContainer config={chartConfig} className="[aspect-ratio:auto] h-[320px] w-full max-w-full min-w-0">
        <LineChart data={chartData} margin={{ top: 18, right: 18, bottom: 28, left: 4 }}>
          <XAxis
            dataKey="altitudeM"
            type="number"
            domain={[0, maxAltitudeM]}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            tickFormatter={(value) =>
              units.value(Number(value) / 1000, "km").toLocaleString("en-US", { maximumFractionDigits: 1 })
            }
            label={{ value: `Altitude (${units.unit("km")})`, position: "insideBottom", offset: -16 }}
          />
          <YAxis
            dataKey="climbRateMps"
            type="number"
            domain={[0, maxClimbRateMps]}
            tickLine={false}
            axisLine={false}
            width={56}
            tickFormatter={(value) =>
              units.value(Number(value), "m/s").toLocaleString("en-US", { maximumFractionDigits: 1 })
            }
            label={{ value: `ROC (${units.unit("m/s")})`, angle: -90, position: "insideLeft" }}
          />
          <ChartTooltip
            content={<CeilingTooltip />}
            cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
            isAnimationActive={false}
            wrapperStyle={{ outline: "none", zIndex: 20 }}
          />
          <ReferenceLine
            y={result.serviceCeilingRateMps}
            stroke="var(--chart-2)"
            strokeDasharray="5 6"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="climbRateMps"
            name="Climb rate"
            stroke="var(--color-climbRateMps)"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 7, stroke: "var(--background)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <ReferenceDot
            x={result.serviceCeilingM}
            y={result.serviceCeilingRateMps}
            r={7}
            fill="var(--background)"
            stroke="var(--chart-2)"
            strokeWidth={3}
          />
          <ReferenceDot
            x={result.absoluteCeilingM}
            y={0}
            r={6}
            fill="var(--background)"
            stroke="var(--muted-foreground)"
            strokeWidth={2.5}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
}
