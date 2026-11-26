"use client";

import type { CostAnalysisResult } from "@packages/backend/tools/logic/cost-analysis";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@packages/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from "recharts";

const chartConfig = {
  unitCost: {
    label: "Unit cost",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

type CostCurveDatum = {
  quantity: number;
  logQuantity: number;
  totalCostUsd: number;
  averageUnitCostUsd: number;
  toolingAmortizationUsdPerUnit: number;
};

type CostTooltipPayload = Array<{
  payload?: CostCurveDatum;
}>;

type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD" | "AUD" | "JPY" | "CHF" | "CNY" | "INR";

const currency = (value: number, currencyCode: CurrencyCode, digits = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const format = (value: number, digits = 0) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function CostTooltip({
  active,
  payload,
  currencyCode,
}: {
  active?: boolean;
  payload?: CostTooltipPayload;
  currencyCode: CurrencyCode;
}) {
  const point = payload?.[0]?.payload;

  if (!active || !point) return null;

  return (
    <div className="border-border/70 bg-background pointer-events-none min-w-44 rounded-md border px-3 py-2 text-xs shadow-lg">
      <p className="text-foreground font-semibold">{format(point.quantity)} units</p>
      <p className="text-muted-foreground mt-1">unit cost {currency(point.averageUnitCostUsd, currencyCode, 0)}</p>
      <p className="text-muted-foreground mt-1">
        fixed share {currency(point.toolingAmortizationUsdPerUnit, currencyCode, 0)} / unit
      </p>
      <p className="text-muted-foreground mt-1">program cost {currency(point.totalCostUsd, currencyCode, 0)}</p>
    </div>
  );
}

export default function CostAnalysisVisualization({
  result,
  currencyCode,
}: {
  result: CostAnalysisResult;
  currencyCode: CurrencyCode;
}) {
  const chartData = result.quantitySweep.map((point) => ({
    ...point,
    logQuantity: Math.log10(point.quantity),
  }));
  const currentCost =
    chartData.find((point) => point.quantity === result.quantity) ??
    chartData.reduce((nearest, point) =>
      Math.abs(point.quantity - result.quantity) < Math.abs(nearest.quantity - result.quantity) ? point : nearest,
    );
  const breakEvenCost =
    result.breakEvenQuantity === null
      ? null
      : (chartData.find((point) => point.quantity === result.breakEvenQuantity) ?? {
          quantity: result.breakEvenQuantity,
          logQuantity: Math.log10(result.breakEvenQuantity),
          averageUnitCostUsd: result.targetUnitPriceUsd ?? result.averageUnitCostUsd,
          toolingAmortizationUsdPerUnit: result.fixedCostUsd / result.breakEvenQuantity,
        });
  const maxUnitCost = Math.max(...chartData.map((point) => point.averageUnitCostUsd), result.targetUnitPriceUsd ?? 0);
  const unitSegments = [
    { label: "fixed", value: result.toolingAmortizationUsdPerUnit, color: "var(--chart-4)" },
    { label: "material", value: result.materialCostUsd / result.quantity, color: "var(--chart-2)" },
    { label: "labor", value: result.laborCostUsd / result.quantity, color: "var(--chart-1)" },
    { label: "setup", value: result.batchSetupCostUsd / result.quantity, color: "var(--chart-3)" },
  ];
  const maxSegmentValue = Math.max(result.averageUnitCostUsd, 1);
  let segmentOffset = 0;

  return (
    <div className="grid min-w-0 gap-6">
      <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2 className="text-foreground text-xl font-semibold">Quantity economics</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            The curve separates fixed-cost dilution from recurring production cost.
          </p>
        </div>
        <p className="text-muted-foreground text-sm">{format(result.quantity)} sale units</p>
      </div>

      <div className="grid min-w-0 gap-4">
        <ChartContainer config={chartConfig} className="[aspect-ratio:auto] h-[310px] w-full max-w-full min-w-0">
          <LineChart accessibilityLayer data={chartData} margin={{ top: 22, right: 24, bottom: 28, left: 6 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="logQuantity"
              type="number"
              domain={["dataMin", "dataMax"]}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tickFormatter={(value) => format(10 ** Number(value), 0)}
              label={{ value: "quantity", position: "insideBottom", offset: -12 }}
            />
            <YAxis
              dataKey="averageUnitCostUsd"
              type="number"
              domain={[0, maxUnitCost * 1.08]}
              tickLine={false}
              axisLine={false}
              width={72}
              tickFormatter={(value) => currency(Number(value), currencyCode, 0)}
            />
            {result.targetUnitPriceUsd !== null && (
              <ReferenceLine
                y={result.targetUnitPriceUsd}
                stroke="var(--chart-2)"
                strokeDasharray="5 6"
                strokeWidth={1.8}
                label={{
                  value: "target price",
                  position: "insideTopRight",
                  fill: "var(--muted-foreground)",
                  fontSize: 12,
                }}
              />
            )}
            <ReferenceLine
              x={Math.log10(result.quantity)}
              stroke="var(--foreground)"
              strokeDasharray="4 5"
              strokeOpacity={0.55}
              label={{
                value: "selected",
                position: "insideTop",
                fill: "var(--muted-foreground)",
                fontSize: 12,
              }}
            />
            <ChartTooltip
              content={<CostTooltip currencyCode={currencyCode} />}
              cursor={{ stroke: "var(--border)", strokeDasharray: "4 5", strokeWidth: 1 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="averageUnitCostUsd"
              name="Unit cost"
              stroke="var(--color-unitCost)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6, stroke: "var(--background)", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <ReferenceDot
              x={currentCost.logQuantity}
              y={result.averageUnitCostUsd}
              r={7}
              fill="var(--background)"
              stroke="var(--foreground)"
              strokeWidth={3}
            />
            {breakEvenCost && (
              <ReferenceDot
                x={breakEvenCost.logQuantity}
                y={result.targetUnitPriceUsd ?? breakEvenCost.averageUnitCostUsd}
                r={7}
                fill="var(--background)"
                stroke="var(--chart-2)"
                strokeWidth={3}
              />
            )}
          </LineChart>
        </ChartContainer>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <LegendLine color="var(--chart-1)" label="Average unit cost" />
          <LegendDot color="var(--foreground)" label="Selected quantity" />
          {breakEvenCost && <LegendDot color="var(--chart-2)" label="Break-even target" />}
          {result.targetUnitPriceUsd !== null && <LegendLine color="var(--chart-2)" dashed label="Target unit price" />}
        </div>

        <div className="text-muted-foreground grid min-w-0 gap-2 text-xs sm:grid-cols-2">
          <p>
            The selected dot is the entered production quantity; curve samples carry unit cost, fixed share, and total
            program cost.
          </p>
          <p>
            The break-even dot appears where target unit price first covers total program cost, including tooling and
            engineering.
          </p>
        </div>
      </div>

      <div className="grid min-w-0 gap-4">
        <svg
          viewBox="0 0 720 190"
          className="bg-background aspect-[720/190] w-full min-w-0 rounded-md"
          role="img"
          aria-label="Average unit cost stack"
        >
          <text x="24" y="34" className="fill-foreground text-[16px] font-semibold">
            Unit cost at selected quantity
          </text>
          <text x="24" y="56" className="fill-muted-foreground text-[12px]">
            Fixed cost is the part that shrinks most as quantity increases.
          </text>
          <rect x="24" y="82" width="600" height="34" rx="6" className="fill-border/45" />
          {unitSegments.map((segment) => {
            const width = Math.max(2, (segment.value / maxSegmentValue) * 600);
            const x = 24 + segmentOffset;
            segmentOffset += width;
            return (
              <rect key={segment.label} x={x} y="82" width={width} height="34" fill={segment.color} opacity="0.9" />
            );
          })}
          <text x="638" y="105" className="fill-foreground text-[13px] font-semibold">
            {currency(result.averageUnitCostUsd, currencyCode, 0)}
          </text>
          <g transform="translate(24 140)">
            {unitSegments.map((segment, index) => (
              <g key={segment.label} transform={`translate(${index * 166} 0)`}>
                <rect width="10" height="10" rx="2" fill={segment.color} />
                <text x="16" y="10" className="fill-muted-foreground text-[11px]">
                  {segment.label} {currency(segment.value, currencyCode, 0)}
                </text>
              </g>
            ))}
          </g>
        </svg>

        <div className="grid min-w-0 gap-4 text-sm sm:grid-cols-3">
          <Readout
            label="Fixed share"
            value={currency(result.toolingAmortizationUsdPerUnit, currencyCode, 0)}
            detail={`${currency(result.fixedCostUsd, currencyCode, 0)} spread over ${format(result.quantity)} units`}
          />
          <Readout
            label="Recurring unit cost"
            value={currency(result.recurringUnitCostUsd, currencyCode, 0)}
            detail="material, labor, scrap, and batch setup"
          />
          <Readout
            label="Break-even"
            value={result.breakEvenQuantity === null ? "not reached" : `${format(result.breakEvenQuantity)} units`}
            detail={
              result.targetUnitPriceUsd === null
                ? "target price not set"
                : `${currency(result.targetUnitPriceUsd, currencyCode, 0)} unit price`
            }
          />
        </div>
      </div>
    </div>
  );
}

function LegendLine({ color, dashed, label }: { color: string; dashed?: boolean; label: string }) {
  return (
    <span className="text-muted-foreground inline-flex items-center gap-2">
      <span
        className="h-0.5 w-5 rounded-full"
        style={{
          backgroundColor: dashed ? "transparent" : color,
          borderTop: dashed ? `2px dashed ${color}` : undefined,
        }}
      />
      {label}
    </span>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="text-muted-foreground inline-flex items-center gap-2">
      <span className="bg-background h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: color }} />
      {label}
    </span>
  );
}

function Readout({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p className="text-foreground mt-1 text-lg font-semibold break-words tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}
