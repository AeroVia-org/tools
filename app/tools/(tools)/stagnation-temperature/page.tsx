"use client";

import { Gauge, Thermometer, Waves } from "lucide-react";

import { calculateStagnationTemperature } from "@packages/backend/tools/logic/stagnation-temperature";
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
import StagnationTemperatureVisualization from "./visualization";

const format = (value: number, digits = 3) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const convertTemperatureToK = (value: number, unit: string) => {
  switch (unit) {
    case "C":
      return value + 273.15;
    case "F":
      return (value - 32) * (5 / 9) + 273.15;
    default:
      return value;
  }
};

const inputs = [
  { key: "mach", label: "Mach number", unit: "M", defaultValue: "2" },
  {
    key: "staticTemperatureK",
    label: "Static temperature",
    unit: "K",
    defaultValue: "220",
    defaultUnit: "K",
    unitOptions: [
      { value: "K", label: "K" },
      { value: "C", label: "°C" },
      { value: "F", label: "°F" },
    ],
    convertValue: convertTemperatureToK,
  },
  { key: "gamma", label: "Specific heat ratio", unit: "-", defaultValue: "1.4" },
];

export default function StagnationTemperatureCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateStagnationTemperature({
        mach: values.mach,
        staticTemperatureK: values.staticTemperatureK,
        gamma: values.gamma,
      }),
  });

  return (
    <ToolPage toolKey="stagnation-temperature">
      <ToolConsole>
        <NumericToolFields toolKey="stagnation-temperature" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Stagnation temperature"
                value={`${format(result.stagnationTemperatureK, 2)} K`}
                detail={`T0/T ${format(result.temperatureRatio, 4)}`}
                icon={Thermometer}
              />
              <ToolMetric label="Pressure ratio" value={format(result.pressureRatio, 4)} detail="p0/p" icon={Gauge} />
              <ToolMetric label="Density ratio" value={format(result.densityRatio, 4)} detail="rho0/rho" icon={Waves} />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="stagnation-temperature result">
        {result ? (
          <ToolVisual
            title="Stagnation heating"
            label={`M ${format(result.mach, 2)}`}
            description="Flow brought to rest at a probe converts kinetic energy into total temperature under the isentropic model."
          >
            <StagnationTemperatureVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the stagnation-flow diagram.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
