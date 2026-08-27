"use client";

import { Activity, Axis3D, ShieldCheck } from "lucide-react";

import { calculateVonMisesStressCalculator } from "@packages/backend/tools/logic/von-mises-stress";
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
import VonMisesStressCalculatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "sigmaXMpa", label: "Sigma x", unit: "MPa", defaultValue: "120" },
  { key: "sigmaYMpa", label: "Sigma y", unit: "MPa", defaultValue: "40" },
  { key: "tauXYMpa", label: "Tau xy", unit: "MPa", defaultValue: "35" },
  { key: "yieldStrengthMpa", label: "Yield strength", unit: "MPa", defaultValue: "275" },
];

export default function VonMisesStressCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateVonMisesStressCalculator({
        sigmaXMpa: values.sigmaXMpa,
        sigmaYMpa: values.sigmaYMpa,
        tauXYMpa: values.tauXYMpa,
        yieldStrengthMpa: values.yieldStrengthMpa,
      }),
  });

  return (
    <ToolPage toolKey="von-mises-stress">
      <ToolConsole>
        <NumericToolFields toolKey="von-mises-stress" fields={fields} />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Equivalent stress"
                value={`${format(result.vonMisesStressMpa)} MPa`}
                detail={`${format(result.yieldUtilization * 100, 1)}% of yield`}
                icon={Activity}
              />
              <ToolMetric
                label="Safety factor"
                value={result.safetyFactor === null ? "not available" : format(result.safetyFactor)}
                detail={result.yieldState === "yield-exceeded" ? "yield exceeded" : "yield reserve check"}
                icon={ShieldCheck}
              />
              <ToolMetric
                label="Principal stresses"
                value={`${format(result.principalStress1Mpa, 1)} / ${format(result.principalStress2Mpa, 1)} MPa`}
                detail={`angle ${format(result.principalAngleDeg, 1)} deg`}
                icon={Axis3D}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="von-mises-stress result">
        {result ? (
          <ToolVisual
            title="Yield check"
            label={`utilization ${format(result.yieldUtilization * 100, 1)}%`}
            description="Resolve the plane-stress state, rotate to principal axes, and compare the point with the yield surface."
          >
            <VonMisesStressCalculatorVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the yield check.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
