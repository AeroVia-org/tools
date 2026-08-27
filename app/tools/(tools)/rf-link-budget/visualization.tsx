"use client";

import type { RfLinkBudgetResult } from "@packages/backend/tools/logic/rf-link-budget";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";

interface RfLinkBudgetVisualizationProps {
  result: RfLinkBudgetResult;
}

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const chartConfig = {
  power: {
    label: "Signal power",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

type LinkBudgetStage = {
  label: string;
  stage: string;
  power: number;
  detail: string;
};

type PowerTooltipPayload = Array<{
  payload?: LinkBudgetStage;
}>;

function PowerTooltip({ active, payload }: { active?: boolean; payload?: PowerTooltipPayload }) {
  const stage = payload?.[0]?.payload;

  if (!active || !stage) {
    return null;
  }

  return (
    <div className="border-border/70 bg-background min-w-48 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">{stage.stage}</p>
      <p className="text-foreground mt-1 font-mono text-sm font-semibold tabular-nums">{format(stage.power, 2)} dBm</p>
      <p className="text-muted-foreground mt-1 max-w-56 leading-5">{stage.detail}</p>
    </div>
  );
}

export function RfLinkBudgetVisualization({ result }: RfLinkBudgetVisualizationProps) {
  const stages: LinkBudgetStage[] = [
    {
      label: "Tx",
      stage: "Tx power",
      power: result.eirpDbm - result.transmitAntennaGainDbi,
      detail: "transmitter output",
    },
    {
      label: "EIRP",
      stage: "EIRP",
      power: result.eirpDbm,
      detail: `+${format(result.transmitAntennaGainDbi, 1)} dBi Tx gain`,
    },
    {
      label: "Space",
      stage: "After space",
      power: result.eirpDbm - result.freeSpacePathLossDb,
      detail: `-${format(result.freeSpacePathLossDb, 1)} dB spreading loss`,
    },
    {
      label: "Rx",
      stage: "Rx input",
      power: result.receivedPowerDbm,
      detail: `+${format(result.receiveAntennaGainDbi, 1)} dBi Rx gain, -${format(result.systemLossDb, 1)} dB losses`,
    },
  ];
  const requiredPowerDbm = result.noisePowerDbm + result.requiredCnDb;
  const minPower =
    Math.floor(Math.min(...stages.map((stage) => stage.power), result.noisePowerDbm, requiredPowerDbm) / 10) * 10 - 10;
  const maxPower =
    Math.ceil(Math.max(...stages.map((stage) => stage.power), result.noisePowerDbm, requiredPowerDbm) / 10) * 10 + 10;

  return (
    <div className="grid min-w-0 gap-5">
      <p className="text-muted-foreground text-sm">Budget steps from transmitter output through receiver input.</p>

      <div className="relative min-w-0">
        <ChartContainer
          initialDimension={{ width: 280, height: 360 }}
          config={chartConfig}
          className="[aspect-ratio:auto] h-[360px] w-full max-w-full min-w-0"
        >
          <LineChart accessibilityLayer data={stages} margin={{ top: 24, right: 12, bottom: 30, left: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} />
            <YAxis
              domain={[minPower, maxPower]}
              tickLine={false}
              axisLine={false}
              width={64}
              tickFormatter={(value) => `${format(Number(value), 0)}dBm`}
            />
            <ReferenceLine
              y={result.noisePowerDbm}
              stroke="var(--chart-2)"
              strokeDasharray="6 6"
              ifOverflow="extendDomain"
            />
            <ReferenceLine
              y={requiredPowerDbm}
              stroke="var(--destructive)"
              strokeDasharray="4 6"
              ifOverflow="extendDomain"
            />
            <ChartTooltip
              content={<PowerTooltip />}
              cursor={{ stroke: "var(--border)", strokeDasharray: "4 4", strokeWidth: 1 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="power"
              name="Signal power"
              stroke="var(--color-power)"
              strokeWidth={3}
              dot={{ r: 5, strokeWidth: 2, fill: "var(--background)" }}
              activeDot={{ r: 7, stroke: "var(--background)", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <ReferenceDot
              x="Rx"
              y={result.receivedPowerDbm}
              r={7}
              fill="var(--background)"
              stroke="var(--color-power)"
              strokeWidth={3}
            />
          </LineChart>
        </ChartContainer>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs">
        <span className="text-muted-foreground">
          <span className="mr-2 inline-block h-0.5 w-5 align-middle" style={{ backgroundColor: "var(--chart-1)" }} />
          Signal power
        </span>
        <span style={{ color: "var(--chart-2)" }}>
          <span className="mr-2 inline-block h-0.5 w-5 align-middle" style={{ backgroundColor: "var(--chart-2)" }} />
          Noise floor
        </span>
        <span className="text-destructive">
          <span className="bg-destructive mr-2 inline-block h-0.5 w-5 align-middle" />
          Required C/N
        </span>
      </div>

      <div className="mt-4 grid min-w-0 gap-4 text-sm sm:grid-cols-4">
        <div>
          <p className="text-muted-foreground">Free-space loss</p>
          <p className="text-foreground mt-1 font-semibold">{format(result.freeSpacePathLossDb, 2)} dB</p>
        </div>
        <div>
          <p className="text-muted-foreground">Noise floor</p>
          <p className="text-foreground mt-1 font-semibold">{format(result.noisePowerDbm, 2)} dBm</p>
        </div>
        <div>
          <p className="text-muted-foreground">Required signal</p>
          <p className="text-foreground mt-1 font-semibold">{format(requiredPowerDbm, 2)} dBm</p>
        </div>
        <div>
          <p className="text-muted-foreground">Receiver input</p>
          <p className="text-foreground mt-1 font-semibold">{format(result.receivedPowerDbm, 2)} dBm</p>
        </div>
      </div>
    </div>
  );
}
