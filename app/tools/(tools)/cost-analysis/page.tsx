"use client";

import { BadgeDollarSign, Factory, PackageCheck, TrendingDown } from "lucide-react";
import { useState } from "react";

import { calculateCostAnalysis } from "@packages/backend/tools/logic/cost-analysis";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import { Separator } from "@packages/ui/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/ui/select";
import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolNumberField,
  ToolOutput,
  ToolPage,
  ToolVisual,
} from "../../components/tool-page";
import CostAnalysisVisualization from "./visualization";

type CurrencyUnit = "USD" | "EUR" | "GBP" | "CAD" | "AUD" | "JPY" | "CHF" | "CNY" | "INR";
const currencyOptions: Array<{ value: CurrencyUnit; label: string }> = [
  { value: "USD", label: "USD - US dollar" },
  { value: "EUR", label: "EUR - euro" },
  { value: "GBP", label: "GBP - pound sterling" },
  { value: "CAD", label: "CAD - Canadian dollar" },
  { value: "AUD", label: "AUD - Australian dollar" },
  { value: "JPY", label: "JPY - Japanese yen" },
  { value: "CHF", label: "CHF - Swiss franc" },
  { value: "CNY", label: "CNY - Chinese yuan" },
  { value: "INR", label: "INR - Indian rupee" },
];
const currency = (value: number, currencyCode: CurrencyUnit, digits = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateCostState(
  values: Record<
    | "quantity"
    | "fixedToolingCostUsd"
    | "engineeringCostUsd"
    | "materialCostPerUnitUsd"
    | "firstUnitLaborCostUsd"
    | "learningRatePercent"
    | "batchSetupCostUsd"
    | "batchSize"
    | "scrapRatePercent"
    | "targetUnitPriceUsd",
    string
  >,
) {
  try {
    const parsed = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, Number.parseFloat(value)]),
    ) as { [K in keyof typeof values]: number };
    if (Object.values(parsed).some(Number.isNaN)) throw new Error("Enter valid numeric cost and quantity values.");
    return { result: calculateCostAnalysis(parsed), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate production cost.",
    };
  }
}

export default function CostAnalysisPage() {
  const [currencyUnit, setCurrencyUnit] = useState<CurrencyUnit>("USD");
  const [quantity, setQuantity] = useState("100");
  const [fixedToolingCostUsd, setFixedToolingCostUsd] = useState("25000");
  const [engineeringCostUsd, setEngineeringCostUsd] = useState("12000");
  const [materialCostPerUnitUsd, setMaterialCostPerUnitUsd] = useState("85");
  const [firstUnitLaborCostUsd, setFirstUnitLaborCostUsd] = useState("180");
  const [learningRatePercent, setLearningRatePercent] = useState("85");
  const [batchSetupCostUsd, setBatchSetupCostUsd] = useState("750");
  const [batchSize, setBatchSize] = useState("25");
  const [scrapRatePercent, setScrapRatePercent] = useState("4");
  const [targetUnitPriceUsd, setTargetUnitPriceUsd] = useState("650");
  const { result, error } = calculateCostState({
    quantity,
    fixedToolingCostUsd,
    engineeringCostUsd,
    materialCostPerUnitUsd,
    firstUnitLaborCostUsd,
    learningRatePercent,
    batchSetupCostUsd,
    batchSize,
    scrapRatePercent,
    targetUnitPriceUsd,
  });

  return (
    <ToolPage toolKey="cost-analysis">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="cost-currency-unit">Currency</FieldLabel>
            <Select
              items={currencyOptions}
              value={currencyUnit}
              onValueChange={(value) => setCurrencyUnit(value as CurrencyUnit)}
            >
              <SelectTrigger id="cost-currency-unit" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {currencyOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <ToolNumberField
            id="quantity"
            label="Sale quantity"
            unit="units"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
          <ToolNumberField
            id="tooling"
            label="Fixed tooling"
            unit={currencyUnit}
            value={fixedToolingCostUsd}
            onChange={(event) => setFixedToolingCostUsd(event.target.value)}
          />
          <ToolNumberField
            id="engineering"
            label="Engineering/NRE"
            unit={currencyUnit}
            value={engineeringCostUsd}
            onChange={(event) => setEngineeringCostUsd(event.target.value)}
          />
          <ToolNumberField
            id="material"
            label="Material per unit"
            unit={currencyUnit}
            value={materialCostPerUnitUsd}
            onChange={(event) => setMaterialCostPerUnitUsd(event.target.value)}
          />
          <ToolNumberField
            id="labor"
            label="First-unit labor"
            unit={currencyUnit}
            value={firstUnitLaborCostUsd}
            onChange={(event) => setFirstUnitLaborCostUsd(event.target.value)}
          />
          <ToolNumberField
            id="learning"
            label="Learning rate"
            unit="%"
            value={learningRatePercent}
            onChange={(event) => setLearningRatePercent(event.target.value)}
          />
          <ToolNumberField
            id="setup"
            label="Batch setup"
            unit={currencyUnit}
            value={batchSetupCostUsd}
            onChange={(event) => setBatchSetupCostUsd(event.target.value)}
          />
          <ToolNumberField
            id="batch"
            label="Batch size"
            unit="units"
            value={batchSize}
            onChange={(event) => setBatchSize(event.target.value)}
          />
          <ToolNumberField
            id="scrap"
            label="Scrap rate"
            unit="%"
            value={scrapRatePercent}
            onChange={(event) => setScrapRatePercent(event.target.value)}
          />
          <ToolNumberField
            id="price"
            label="Target unit price"
            unit={currencyUnit}
            value={targetUnitPriceUsd}
            onChange={(event) => setTargetUnitPriceUsd(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                icon={BadgeDollarSign}
                label="Average unit cost"
                value={currency(result.averageUnitCostUsd, currencyUnit, 0)}
                detail={`${currency(result.recurringUnitCostUsd, currencyUnit, 0)} recurring per sale unit`}
              />
              <ToolMetric
                icon={Factory}
                label="Total program cost"
                value={currency(result.totalCostUsd, currencyUnit, 0)}
                detail={`${currency(result.fixedCostUsd, currencyUnit, 0)} fixed cost`}
              />
              <ToolMetric
                icon={TrendingDown}
                label="Break-even quantity"
                value={result.breakEvenQuantity === null ? "Not reached" : `${result.breakEvenQuantity} units`}
                detail={
                  result.targetUnitPriceUsd === null
                    ? "No target price"
                    : `${currency(result.targetUnitPriceUsd, currencyUnit, 0)} target price`
                }
              />
              <ToolMetric
                icon={PackageCheck}
                label="Profit at quantity"
                value={result.profitUsd === null ? "n/a" : currency(result.profitUsd, currencyUnit, 0)}
                detail={
                  result.grossMarginPercent === null
                    ? "No revenue target"
                    : `${format(result.grossMarginPercent, 1)}% gross margin`
                }
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>
      <ToolOutput aria-label="cost-analysis result">
        {result ? (
          <div className="grid gap-6">
            <ToolVisual
              title="Program cost across quantity"
              label={`${format(result.quantity, 0)} sale units`}
              description="Learning, scrap, setup, and fixed costs combine to set the average unit cost and break-even point."
            >
              <CostAnalysisVisualization result={result} currencyCode={currencyUnit} />
            </ToolVisual>
            <Separator />
            <div>
              <h3 className="text-foreground text-base font-semibold">Cost breakdown</h3>
              <div className="mt-4 grid gap-3 text-sm">
                <Breakdown
                  label="Effective build quantity"
                  value={`${format(result.effectiveBuildQuantity, 1)} units`}
                />
                <Breakdown label="Material cost" value={currency(result.materialCostUsd, currencyUnit, 0)} />
                <Breakdown label="Labor cost" value={currency(result.laborCostUsd, currencyUnit, 0)} />
                <Breakdown label="Batch setup cost" value={currency(result.batchSetupCostUsd, currencyUnit, 0)} />
                <Breakdown
                  label="Tooling amortization"
                  value={`${currency(result.toolingAmortizationUsdPerUnit, currencyUnit, 0)} / unit`}
                />
                <Breakdown label="Learning exponent" value={format(result.learningExponent, 3)} />
              </div>
            </div>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the cost analysis.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}

function Breakdown({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border/70 flex min-w-0 items-center justify-between gap-4 border-b pb-2 last:border-0">
      <span className="text-muted-foreground min-w-0">{label}</span>
      <span className="text-foreground min-w-0 text-right font-mono font-semibold break-words tabular-nums">
        {value}
      </span>
    </div>
  );
}
