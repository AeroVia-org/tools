"use client";

import { Activity, Repeat2 } from "lucide-react";

import { estimateBasquinFatigueLife } from "@packages/backend/tools/logic/fatigue-life-estimator";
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
import FatigueLifeVisualization from "./visualization";

const format = (value: number, digits = 3) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "stressAmplitudeMpa", label: "Stress amplitude", unit: "MPa", defaultValue: "250" },
  { key: "fatigueStrengthCoefficientMpa", label: "Fatigue strength coefficient", unit: "MPa", defaultValue: "1000" },
  { key: "fatigueStrengthExponent", label: "Fatigue strength exponent", unit: "-", defaultValue: "-0.1" },
];

export default function FatigueLifeEstimatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      estimateBasquinFatigueLife({
        stressAmplitudeMpa: values.stressAmplitudeMpa,
        fatigueStrengthCoefficientMpa: values.fatigueStrengthCoefficientMpa,
        fatigueStrengthExponent: values.fatigueStrengthExponent,
      }),
  });

  return (
    <ToolPage toolKey="fatigue-life-estimator">
      <ToolConsole>
        <NumericToolFields toolKey="fatigue-life-estimator" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Cycles to failure"
                value={format(result.cyclesToFailure, 0)}
                detail={`log₁₀ N = ${format(result.log10CyclesToFailure, 3)}`}
                icon={Activity}
              />
              <ToolMetric
                label="Reversals to failure"
                value={format(result.reversalsToFailure, 0)}
                detail="2Nf"
                icon={Repeat2}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="fatigue-life-estimator result">
        {result ? (
          <ToolVisual
            title="Basquin S-N point"
            label={`${format(result.stressAmplitudeMpa, 1)} MPa`}
            description="The stress-life line maps cyclic stress amplitude to the predicted cycles to failure."
          >
            <FatigueLifeVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the S-N curve.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
