"use client";

import { Droplets, Gauge, Zap } from "lucide-react";

import { calculateTurbopumpPowerEstimator } from "@packages/backend/tools/logic/turbopump-power-estimator";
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
import TurbopumpPowerEstimatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const formatPowerKw = (valueW: number) => `${format(valueW / 1000)} kW`;

const inputs = [
  { key: "massFlowKgS", label: "Mass flow", unit: "kg/s", defaultValue: "25" },
  { key: "pressureRiseMpa", label: "Pressure rise", unit: "MPa", defaultValue: "8" },
  { key: "fluidDensityKgM3", label: "Fluid density", unit: "kg/m3", defaultValue: "1000" },
  { key: "pumpEfficiency", label: "Pump efficiency", unit: "0-1", defaultValue: "0.68" },
];

export default function TurbopumpPowerEstimatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateTurbopumpPowerEstimator({
        massFlowKgS: values.massFlowKgS,
        pressureRiseMpa: values.pressureRiseMpa,
        fluidDensityKgM3: values.fluidDensityKgM3,
        pumpEfficiency: values.pumpEfficiency,
      }),
  });

  return (
    <ToolPage toolKey="turbopump-power-estimator">
      <ToolConsole>
        <NumericToolFields toolKey="turbopump-power-estimator" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Shaft power"
                value={formatPowerKw(result.shaftPowerW)}
                detail={`${format(result.shaftPowerHp, 1)} hp turbine-side input`}
                icon={Zap}
              />
              <ToolMetric
                label="Hydraulic power"
                value={formatPowerKw(result.hydraulicPowerW)}
                detail={`flow times ${format(result.pressureRiseMpa)} MPa pressure rise`}
                icon={Gauge}
              />
              <ToolMetric
                label="Volumetric flow"
                value={`${format(result.volumetricFlowM3S * 1000)} L/s`}
                detail={`${format(result.massFlowKgS)} kg/s at ${format(result.fluidDensityKgM3, 0)} kg/m³`}
                icon={Droplets}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="turbopump-power-estimator result">
        {result ? (
          <ToolVisual
            title="Pump energy rise"
            label={`${format(result.shaftPowerW / 1000)} kW shaft`}
            description="The pump converts shaft work into hydraulic power by pushing a measured volumetric flow through the required pressure rise."
          >
            <TurbopumpPowerEstimatorVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the pump power result.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
