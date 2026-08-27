"use client";

import type { PayloadMassBudgetResult } from "@packages/backend/tools/logic/payload-mass-budget";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { Bar, BarChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts";

interface PayloadMassBudgetVisualizationProps {
  result: PayloadMassBudgetResult;
}

type RollupData = {
  name: string;
  dryMass: number;
  itemContingency: number;
  propellant: number;
  systemMargin: number;
  remainingMargin: number;
  overrun: number;
};

type TooltipRow = {
  label: string;
  value: number;
  color: string;
};

const categoryLabels: Record<string, string> = {
  payload: "Payload",
  structure: "Structure",
  propulsion: "Propulsion",
  power: "Power",
  avionics: "Avionics",
  thermal: "Thermal",
  communications: "Comms",
  other: "Other",
};

const chartConfig = {
  dryMass: {
    label: "Dry mass",
    color: "var(--chart-1)",
  },
  itemContingency: {
    label: "Item contingency",
    color: "var(--chart-2)",
  },
  propellant: {
    label: "Propellant",
    color: "var(--chart-3)",
  },
  systemMargin: {
    label: "System margin",
    color: "var(--chart-4)",
  },
  remainingMargin: {
    label: "Launch margin",
    color: "var(--chart-5)",
  },
  overrun: {
    label: "Over capacity",
    color: "var(--destructive)",
  },
} satisfies ChartConfig;

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

function RollupTooltip({ active, rows }: { active?: boolean; rows: TooltipRow[] }) {
  if (!active || rows.length === 0) {
    return null;
  }

  return (
    <div className="border-border/70 bg-background min-w-52 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">Launch mass rollup</p>
      <div className="mt-2 space-y-1">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[0.75rem_minmax(0,1fr)_4.8rem] items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: row.color }} />
            <span className="text-muted-foreground">{row.label}</span>
            <span className="text-foreground text-right font-mono tabular-nums">{format(row.value, 1)} kg</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PayloadMassBudgetVisualization({ result }: PayloadMassBudgetVisualizationProps) {
  const launchCapacity = result.launchVehicleCapacityKg;
  const launchMarginKg = result.launchMarginKg ?? 0;
  const remainingMargin = launchCapacity === null ? 0 : Math.max(0, launchMarginKg);
  const overrun = launchCapacity === null ? 0 : Math.max(0, -launchMarginKg);
  const rollupData: RollupData[] = [
    {
      name: "Mass budget",
      dryMass: result.dryMassKg,
      itemContingency: result.itemContingencyMassKg,
      propellant: result.propellantMassKg,
      systemMargin: result.systemMarginKg,
      remainingMargin,
      overrun,
    },
  ];
  const chartDomainMax = Math.max(result.totalWetMassKg + overrun, launchCapacity ?? result.totalWetMassKg, 1);
  const maxCategoryMass = Math.max(1, ...result.categorySummaries.map((summary) => summary.wetMassKg));
  const rollupRows: TooltipRow[] = [
    { label: "Dry mass", value: result.dryMassKg, color: chartConfig.dryMass.color },
    { label: "Item contingency", value: result.itemContingencyMassKg, color: chartConfig.itemContingency.color },
    { label: "Propellant", value: result.propellantMassKg, color: chartConfig.propellant.color },
    { label: "System margin", value: result.systemMarginKg, color: chartConfig.systemMargin.color },
    { label: "Launch margin", value: remainingMargin, color: chartConfig.remainingMargin.color },
    { label: "Over capacity", value: overrun, color: chartConfig.overrun.color },
  ].filter((row) => row.value > 0);
  const capacityLabel =
    launchCapacity === null
      ? "No launch capacity limit entered"
      : `${format(result.totalWetMassKg, 1)} / ${format(launchCapacity, 1)} kg used`;
  const marginLabel =
    launchCapacity === null
      ? "Add a capacity to see launch margin"
      : launchMarginKg >= 0
        ? `${format(launchMarginKg, 1)} kg remaining`
        : `${format(Math.abs(launchMarginKg), 1)} kg over capacity`;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          The rollup shows how subsystem dry mass grows through contingency, propellant, system margin, and the final
          launch capacity gate.
        </p>
        <p className="text-foreground text-sm font-semibold">{marginLabel}</p>
      </div>

      <div className="grid min-w-0 gap-6">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 text-sm">
            <p className="text-foreground font-semibold">Launch mass envelope</p>
            <p className="text-muted-foreground">{capacityLabel}</p>
          </div>

          <div className="relative">
            <ChartContainer config={chartConfig} className="h-[220px] w-full max-w-full min-w-0 overflow-hidden">
              <BarChart
                data={rollupData}
                layout="vertical"
                margin={{ top: 28, right: 28, bottom: 22, left: 10 }}
                stackOffset="none"
              >
                <CartesianGrid horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, chartDomainMax]}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${format(Number(value), 0)} kg`}
                />
                <YAxis dataKey="name" type="category" hide />
                {launchCapacity !== null && (
                  <ReferenceLine x={launchCapacity} stroke="var(--foreground)" strokeDasharray="5 5" strokeWidth={2} />
                )}
                <ChartTooltip
                  content={<RollupTooltip rows={rollupRows} />}
                  cursor={{ fill: "var(--muted)" }}
                  isAnimationActive={false}
                />
                <Bar dataKey="dryMass" stackId="mass" fill="var(--color-dryMass)" radius={[6, 0, 0, 6]} />
                <Bar dataKey="itemContingency" stackId="mass" fill="var(--color-itemContingency)" />
                <Bar dataKey="propellant" stackId="mass" fill="var(--color-propellant)" />
                <Bar dataKey="systemMargin" stackId="mass" fill="var(--color-systemMargin)" />
                <Bar dataKey="remainingMargin" stackId="mass" fill="var(--color-remainingMargin)" fillOpacity={0.45} />
                <Bar dataKey="overrun" stackId="mass" fill="var(--color-overrun)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ChartContainer>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
            {rollupRows.map((row) => (
              <span key={row.label} className="text-muted-foreground">
                <span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: row.color }} />
                {row.label} {format(row.value, 1)} kg
              </span>
            ))}
            {launchCapacity !== null && (
              <span className="text-foreground">
                <span className="bg-foreground mr-2 inline-block h-0.5 w-5 align-middle" />
                Launch capacity {format(launchCapacity, 1)} kg
              </span>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <div>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 text-sm">
              <p className="text-foreground font-semibold">Subsystem category load</p>
              <p className="text-muted-foreground">dry mass plus item contingency</p>
            </div>
            <div className="space-y-3">
              {result.categorySummaries.map((summary) => {
                const dryWidth = (summary.dryMassKg / maxCategoryMass) * 100;
                const contingencyWidth = (summary.contingencyMassKg / maxCategoryMass) * 100;

                return (
                  <div
                    key={summary.category}
                    className="grid grid-cols-[6.5rem_minmax(0,1fr)_5rem] items-center gap-3 text-sm"
                  >
                    <span className="text-muted-foreground truncate">{categoryLabels[summary.category]}</span>
                    <div className="bg-default flex h-3 overflow-hidden rounded-full">
                      <div className="bg-primary h-full" style={{ width: `${dryWidth}%` }} />
                      <div className="bg-secondary h-full" style={{ width: `${contingencyWidth}%` }} />
                    </div>
                    <span className="text-foreground text-right font-semibold tabular-nums">
                      {format(summary.wetMassKg, 1)} kg
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
            <span className="text-muted-foreground">
              <span className="bg-primary mr-2 inline-block h-2 w-2 rounded-full" />
              dry mass
            </span>
            <span className="text-muted-foreground">
              <span className="bg-secondary mr-2 inline-block h-2 w-2 rounded-full" />
              item contingency
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
