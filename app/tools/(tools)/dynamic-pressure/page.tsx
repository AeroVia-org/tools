"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { Gauge, Wind } from "lucide-react";

import { calculateDynamicPressure } from "@packages/backend/tools/logic/dynamic-pressure";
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
import DynamicPressureVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "velocityMps", label: "Velocity", unit: "m/s", defaultValue: "100" },
  { key: "densityKgM3", label: "Air density", unit: "kg/m3", defaultValue: "1.225" },
];

export default function DynamicPressureCalculatorPage() {
  const units = useToolUnits();
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateDynamicPressure({ velocityMps: values.velocityMps, densityKgM3: values.densityKgM3 }),
  });

  return (
    <ToolPage toolKey="dynamic-pressure">
      <ToolConsole>
        <NumericToolFields toolKey="dynamic-pressure" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Dynamic pressure"
                value={`${units.format(result.dynamicPressureKpa, "kPa", 3)}`}
                detail={`${units.format(result.dynamicPressurePa, "Pa", 1)} · ${units.format(result.dynamicPressurePsf, "psf", 2)}`}
                icon={Gauge}
              />
              <ToolMetric
                label="Equivalent airspeed"
                value={`${units.format(result.equivalentAirspeedMps, "m/s", 2)}`}
                detail={`${units.format(result.equivalentAirspeedKt, "kt", 1)} · density ratio ${format(result.densityRatioToSeaLevel, 3)}`}
                icon={Wind}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="dynamic-pressure result">
        {result ? (
          <ToolVisual
            title="Q-bar build-up"
            description="Velocity shapes the curve through V² while density shifts its pressure level."
          >
            <DynamicPressureVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the pressure curve.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
