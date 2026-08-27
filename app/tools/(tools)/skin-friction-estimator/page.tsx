"use client";

import { Gauge, PanelTop, Wind } from "lucide-react";

import { estimateSkinFriction } from "@packages/backend/tools/logic/skin-friction-estimator";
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
import SkinFrictionVisualization from "./visualization";

const format = (value: number, digits = 4) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const formatScientific = (value: number) => value.toExponential(2).replace("e+", "e");

const inputs = [
  { key: "reynoldsNumber", label: "Reynolds number", unit: "-", defaultValue: "10000000" },
  { key: "turbulentFraction", label: "Turbulent fraction", unit: "0-1", defaultValue: "1" },
  { key: "wettedAreaM2", label: "Wetted area", unit: "m2", defaultValue: "50" },
  { key: "referenceAreaM2", label: "Reference area", unit: "m2", defaultValue: "16" },
  { key: "dynamicPressurePa", label: "Dynamic pressure", unit: "Pa", defaultValue: "5000" },
];

export default function SkinFrictionEstimatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      estimateSkinFriction({
        reynoldsNumber: values.reynoldsNumber,
        turbulentFraction: values.turbulentFraction,
        wettedAreaM2: values.wettedAreaM2,
        referenceAreaM2: values.referenceAreaM2,
        dynamicPressurePa: values.dynamicPressurePa,
      }),
  });

  return (
    <ToolPage toolKey="skin-friction-estimator">
      <ToolConsole>
        <NumericToolFields toolKey="skin-friction-estimator" fields={fields} columns="one" />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="skin-friction-estimator result">
        {result ? (
          <>
            <ToolVisual
              title="Skin-friction build-up"
              label={`Re ${formatScientific(result.reynoldsNumber)}`}
              description="The selected surface fraction blends laminar and turbulent skin-friction estimates."
            >
              <SkinFrictionVisualization result={result} />
            </ToolVisual>

            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Blended Cf"
                value={format(result.blendedSkinFrictionCoefficient, 6)}
                detail="skin-friction coefficient"
                icon={Gauge}
              />
              <ToolMetric
                label="Skin-friction drag"
                value={`${format(result.skinFrictionDragN, 2)} N`}
                detail="q Swet Cf"
                icon={Wind}
              />
              <ToolMetric
                label="Equivalent CD"
                value={format(result.equivalentDragCoefficient, 5)}
                detail="referenced to planform area"
                icon={PanelTop}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the boundary-layer split.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
