"use client";

import { Fuel, Gauge, Scale } from "lucide-react";

import { calculateThrustSpecificFuelConsumption } from "@packages/backend/tools/logic/thrust-specific-fuel-consumption";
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
import TsfcVisualization from "./visualization";

const format = (value: number, digits = 4) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "fuelMassFlowKgS", label: "Fuel mass flow", unit: "kg/s", defaultValue: "0.8" },
  { key: "thrustN", label: "Thrust", unit: "N", defaultValue: "12000" },
];

export default function ThrustSpecificFuelConsumptionPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateThrustSpecificFuelConsumption({
        fuelMassFlowKgS: values.fuelMassFlowKgS,
        thrustN: values.thrustN,
      }),
  });

  return (
    <ToolPage toolKey="thrust-specific-fuel-consumption">
      <ToolConsole>
        <NumericToolFields toolKey="thrust-specific-fuel-consumption" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="TSFC"
                value={`${format(result.tsfcKgPerNh, 5)} kg/(N h)`}
                detail={`${format(result.tsfcLbPerLbfH)} lb/(lbf h)`}
                icon={Gauge}
              />
              <ToolMetric
                label="Fuel flow"
                value={`${format(result.fuelFlowKgH, 1)} kg/h`}
                detail={`${format(result.fuelMassFlowKgS, 3)} kg/s`}
                icon={Fuel}
              />
              <ToolMetric
                label="TSFC in kg/(N s)"
                value={format(result.tsfcKgPerNs, 8)}
                detail="SI base-time form"
                icon={Scale}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="thrust-specific-fuel-consumption result">
        {result ? (
          <ToolVisual
            title="Fuel-to-thrust ratio"
            label={`${format(result.tsfcLbPerLbfH, 3)} lb/(lbf h)`}
            description="TSFC is the fuel mass flow required to hold one unit of thrust for one unit of time."
          >
            <TsfcVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the fuel-to-thrust diagram.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
