"use client";

import { Clock3, Gauge, Waves } from "lucide-react";

import { calculateSecondOrderResponseCalculator } from "@packages/backend/tools/logic/second-order-response";
import { Separator } from "@packages/ui/components/ui/separator";
import { NumericToolFields, useNumericToolForm } from "../../components/numeric-tool-form";
import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolOutput,
  ToolPage,
  ToolVisual,
} from "../../components/tool-page";
import SecondOrderResponseCalculatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const formatResultValue = (value: number | boolean | null, unit = "") => {
  if (value === null) return "not available";
  if (typeof value === "boolean") return value ? "yes" : "no";
  return unit ? `${format(value, 2)} ${unit}` : format(value, 2);
};

const inputs = [
  { key: "naturalFrequencyRadS", label: "Natural frequency", unit: "rad/s", defaultValue: "8" },
  { key: "dampingRatio", label: "Damping ratio", unit: "zeta", defaultValue: "0.45" },
  { key: "settlingBandPercent", label: "Settling band", unit: "%", defaultValue: "2" },
];

export default function SecondOrderResponseCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateSecondOrderResponseCalculator({
        naturalFrequencyRadS: values.naturalFrequencyRadS,
        dampingRatio: values.dampingRatio,
        settlingBandPercent: values.settlingBandPercent,
      }),
  });

  return (
    <ToolPage toolKey="second-order-response">
      <ToolConsole>
        <NumericToolFields toolKey="second-order-response" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Settling time"
                value={formatResultValue(result.settlingTimeS, "s")}
                detail={`${format(result.settlingBandPercent, 1)}% final-value band`}
                icon={Clock3}
              />
              <ToolMetric
                label="Overshoot"
                value={formatResultValue(result.percentOvershoot, "%")}
                detail={result.dampingRegime}
                icon={Gauge}
              />
              <ToolMetric
                label="Damped natural frequency"
                value={formatResultValue(result.dampedNaturalFrequencyRadS, "rad/s")}
                detail="oscillation rate when underdamped"
                icon={Waves}
              />
            </ToolMetrics>

            <div className="border-border/70 mt-6 grid gap-3 border-t pt-5 text-sm">
              <DetailRow label="Peak time" value={formatResultValue(result.peakTimeS, "s")} />
              <DetailRow
                label="Peak response"
                value={result.peakResponse === null ? "not available" : format(result.peakResponse, 3)}
              />
              <DetailRow label="Decay rate" value={formatResultValue(result.decayRatePerS, "1/s")} />
              <DetailRow label="Damping time constant" value={formatResultValue(result.timeConstantS, "s")} />
              <DetailRow label="Response at settling estimate" value={format(result.responseAtSettlingTime, 3)} />
            </div>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="second-order-response result">
        {result ? (
          <ToolVisual
            title="Unit-step transient response"
            label={`${result.dampingRegime} · Ts ${format(result.settlingTimeS)} s`}
            description="The curve shows overshoot, damping decay, and the selected settling band."
          >
            <SecondOrderResponseCalculatorVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the transient response.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border/70 flex min-w-0 items-center justify-between gap-4 border-b pb-2 last:border-0">
      <span className="text-muted-foreground min-w-0">{label}</span>
      <span className="text-foreground min-w-0 text-right font-mono font-semibold break-words tabular-nums">
        {value}
      </span>
    </div>
  );
}
