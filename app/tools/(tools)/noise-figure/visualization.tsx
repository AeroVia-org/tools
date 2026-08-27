"use client";

import type { CascadedNoiseFigureResult } from "@packages/backend/tools/logic/noise-figure";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@packages/ui/components/ui/chart";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const contributionConfig = {
  contribution: {
    label: "Noise contribution",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const gainConfig = {
  cumulativeGain: {
    label: "Cumulative gain",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export default function Visualization({ result }: { result: CascadedNoiseFigureResult }) {
  const chartData = result.stages.map((stage, index) => ({
    stage: stage.name,
    stageIndex: index + 1,
    contribution: Number(stage.contributionToTotalNoiseFactor.toFixed(5)),
    noiseFigure: stage.noiseFigureDb,
    gain: stage.gainDb,
    cumulativeGain: Number(stage.cumulativeGainDb.toFixed(2)),
  }));
  const maxContribution = Math.max(...chartData.map((stage) => stage.contribution), 1);
  const maxGain = Math.max(...chartData.map((stage) => stage.cumulativeGain), 0);
  const minGain = Math.min(...chartData.map((stage) => stage.cumulativeGain), 0);

  return (
    <div className="grid gap-5">
      <section className="min-w-0 space-y-3">
        <ChartContainer config={contributionConfig} className="h-[260px] w-full max-w-full min-w-0 overflow-hidden">
          <BarChart data={chartData} margin={{ top: 12, right: 12, bottom: 34, left: 6 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="stage"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              label={{
                value: "Receiver stage",
                position: "insideBottom",
                offset: -16,
                fill: "var(--muted-foreground)",
              }}
            />
            <YAxis
              domain={[0, maxContribution * 1.15]}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={44}
              tickFormatter={(value) => format(Number(value), 2)}
              label={{
                value: "F term",
                angle: -90,
                position: "insideLeft",
                offset: 2,
                fill: "var(--muted-foreground)",
              }}
            />
            <ChartTooltip
              cursor={{ fill: "var(--muted)" }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) => {
                    const point = payload?.[0]?.payload as (typeof chartData)[number] | undefined;
                    return point ? `Stage ${point.stageIndex}: ${point.stage}` : "Stage";
                  }}
                  formatter={(value, name, item) => {
                    const point = item.payload as (typeof chartData)[number];
                    return [
                      <span key="value">
                        +{format(Number(value), 4)} F · NF {format(point.noiseFigure, 2)} dB · gain{" "}
                        {format(point.gain, 2)} dB
                      </span>,
                      contributionConfig.contribution.label,
                    ];
                  }}
                />
              }
            />
            <Bar dataKey="contribution" fill="var(--color-contribution)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
        <p className="text-muted-foreground text-sm">Lower bars mean less input-referred noise in the total factor.</p>
      </section>

      <section className="min-w-0 space-y-3 border-t pt-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h4 className="text-foreground text-sm font-semibold">Cumulative gain shielding</h4>
          <p className="text-muted-foreground text-sm">Gain before a noisy stage divides its Friis term</p>
        </div>
        <ChartContainer config={gainConfig} className="h-[230px] w-full max-w-full min-w-0 overflow-hidden">
          <LineChart data={chartData} margin={{ top: 12, right: 12, bottom: 34, left: 6 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="stage"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              label={{
                value: "Receiver stage",
                position: "insideBottom",
                offset: -16,
                fill: "var(--muted-foreground)",
              }}
            />
            <YAxis
              domain={[Math.floor(minGain / 10) * 10, Math.ceil(maxGain / 10) * 10 || 10]}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={44}
              tickFormatter={(value) => `${format(Number(value), 0)}`}
              label={{
                value: "Gain (dB)",
                angle: -90,
                position: "insideLeft",
                offset: 2,
                fill: "var(--muted-foreground)",
              }}
            />
            <ChartTooltip
              cursor={{ stroke: "var(--border)" }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) => {
                    const point = payload?.[0]?.payload as (typeof chartData)[number] | undefined;
                    return point ? `Through ${point.stage}` : "Stage";
                  }}
                  formatter={(value) => [`${format(Number(value), 2)} dB`, gainConfig.cumulativeGain.label]}
                />
              }
            />
            <Line
              type="linear"
              dataKey="cumulativeGain"
              stroke="var(--color-cumulativeGain)"
              strokeWidth={3}
              dot={{ r: 4, fill: "var(--background)", stroke: "var(--color-cumulativeGain)", strokeWidth: 2 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ChartContainer>
      </section>
    </div>
  );
}
