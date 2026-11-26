"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { Expand, MoveHorizontal, Thermometer } from "lucide-react";

import { calculateThermalStressCalculator } from "@packages/backend/tools/logic/thermal-stress";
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
import ThermalStressCalculatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "elasticModulusGpa", label: "Elastic modulus", unit: "GPa", defaultValue: "70" },
  {
    key: "thermalExpansionMicroPerK",
    label: "Thermal expansion",
    unit: "microstrain/K",
    defaultValue: "23",
  },
  { key: "temperatureChangeK", label: "Temperature change", unit: "ΔK", defaultValue: "80" },
  { key: "areaMm2", label: "Area", unit: "mm2", defaultValue: "250" },
  { key: "constraintFactor", label: "Constraint factor", unit: "0-1", defaultValue: "1" },
];

export default function ThermalStressCalculatorPage() {
  const units = useToolUnits();
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateThermalStressCalculator({
        elasticModulusGpa: values.elasticModulusGpa,
        thermalExpansionMicroPerK: values.thermalExpansionMicroPerK,
        temperatureChangeK: values.temperatureChangeK,
        areaMm2: values.areaMm2,
        constraintFactor: values.constraintFactor,
      }),
  });

  return (
    <ToolPage toolKey="thermal-stress">
      <ToolConsole>
        <NumericToolFields toolKey="thermal-stress" fields={fields} />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Thermal stress"
                value={`${units.format(result.thermalStressMagnitudeMpa, "MPa", 2)}`}
                detail={result.stressSense === "none" ? "no restrained strain" : `${result.stressSense} from restraint`}
                icon={Thermometer}
              />
              <ToolMetric
                label="Prevented strain"
                value={`${format(result.preventedThermalStrain * 1e6, 1)} microstrain`}
                detail="thermal strain turned into stress"
                icon={Expand}
              />
              <ToolMetric
                label="Thermal force"
                value={`${units.format(result.thermalForceMagnitudeN, "N", 2)}`}
                detail="reaction across the section"
                icon={MoveHorizontal}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="thermal-stress result">
        {result ? (
          <ToolVisual
            title="Thermal restraint"
            label={`${units.format(result.thermalStressMagnitudeMpa, "MPa", 1)} ${result.stressSense === "none" ? "no reaction" : result.stressSense}`}
            description="Free strain becomes stress where expansion is blocked."
          >
            <ThermalStressCalculatorVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the thermal-restraint result.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
