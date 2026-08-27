"use client";

import { Gauge, Ratio, Waves } from "lucide-react";

import { calculateShearFlowCalculator } from "@packages/backend/tools/logic/shear-flow";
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
import ShearFlowCalculatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "shearForceN", label: "Shear force", unit: "N", defaultValue: "12000" },
  { key: "firstMomentAreaM3", label: "First moment of area", unit: "m3", defaultValue: "0.00008" },
  { key: "secondMomentAreaM4", label: "Second moment of area", unit: "m4", defaultValue: "0.000004" },
  { key: "wallThicknessMm", label: "Wall thickness", unit: "mm", defaultValue: "2.5" },
];

export default function ShearFlowCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateShearFlowCalculator({
        shearForceN: values.shearForceN,
        firstMomentAreaM3: values.firstMomentAreaM3,
        secondMomentAreaM4: values.secondMomentAreaM4,
        wallThicknessMm: values.wallThicknessMm,
      }),
  });

  return (
    <ToolPage toolKey="shear-flow">
      <ToolConsole>
        <NumericToolFields toolKey="shear-flow" fields={fields} />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Shear flow"
                value={`${format(result.shearFlowNPerM)} N/m`}
                detail={`${format(result.shearFlowNPerMm)} N/mm along the chosen wall path`}
                icon={Waves}
              />
              <ToolMetric
                label="Wall shear stress"
                value={`${format(result.shearStressMpa)} MPa`}
                detail={`Flow direction: ${result.shearDirection}`}
                icon={Gauge}
              />
              <ToolMetric
                label="Q / I lever"
                value={`${format(result.firstMomentToInertiaRatioPerM)} 1/m`}
                detail={`${format(result.wallThicknessMm)} mm wall thickness`}
                icon={Ratio}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="shear-flow result">
        {result ? (
          <ToolVisual
            title="Shear flow"
            label={`${format(result.shearFlowNPerMm)} N/mm`}
            description="Transverse load becomes wall line load, then shear stress."
          >
            <ShearFlowCalculatorVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the shear-flow result.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
