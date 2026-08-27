"use client";

import { Gauge, Wind } from "lucide-react";

import { calculatePitotStaticAirspeed } from "@packages/backend/tools/logic/pitot-static-airspeed";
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
import PitotStaticVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "differentialPressurePa", label: "Differential pressure", unit: "Pa", defaultValue: "5000" },
  { key: "densityKgM3", label: "Air density", unit: "kg/m3", defaultValue: "1.225" },
];

export default function PitotStaticAirspeedPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculatePitotStaticAirspeed({
        differentialPressurePa: values.differentialPressurePa,
        densityKgM3: values.densityKgM3,
      }),
  });

  return (
    <ToolPage toolKey="pitot-static-airspeed">
      <ToolConsole>
        <NumericToolFields toolKey="pitot-static-airspeed" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Indicated airspeed"
                value={`${format(result.indicatedAirspeedMps)} m/s`}
                detail={`${format(result.indicatedAirspeedKt)} kt`}
                icon={Wind}
              />
              <ToolMetric
                label="Dynamic pressure"
                value={`${format(result.differentialPressurePa, 1)} Pa`}
                detail="pitot-static pressure difference"
                icon={Gauge}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="pitot-static-airspeed result">
        {result ? (
          <ToolVisual
            title="Pitot-static pressure split"
            label={`${format(result.indicatedAirspeedKt, 1)} kt`}
            description="The forward opening senses total pressure while side ports sense static pressure; their difference is dynamic pressure."
          >
            <PitotStaticVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the pressure diagram.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
