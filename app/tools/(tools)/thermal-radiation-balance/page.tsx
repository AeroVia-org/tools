"use client";

import { Gauge, Thermometer, Waves, Zap } from "lucide-react";

import { calculateThermalRadiationBalance } from "@packages/backend/tools/logic/thermal-radiation-balance";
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
import ThermalRadiationBalanceVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "absorbedPowerW", label: "Absorbed power", unit: "W", defaultValue: "1000" },
  { key: "radiatingAreaM2", label: "Radiating area", unit: "m2", defaultValue: "4" },
  { key: "emissivity", label: "Emissivity", unit: "0-1", defaultValue: "0.85" },
];

export default function ThermalRadiationBalancePage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateThermalRadiationBalance({
        absorbedPowerW: values.absorbedPowerW,
        radiatingAreaM2: values.radiatingAreaM2,
        emissivity: values.emissivity,
      }),
  });

  return (
    <ToolPage toolKey="thermal-radiation-balance">
      <ToolConsole>
        <NumericToolFields toolKey="thermal-radiation-balance" fields={fields} columns="one" />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="thermal-radiation-balance result">
        {result ? (
          <>
            <ToolVisual
              title="Radiative equilibrium"
              label={`${format(result.equilibriumTemperatureK, 1)} K`}
              description="Surface temperature settles where absorbed power equals emitted thermal radiation."
            >
              <ThermalRadiationBalanceVisualization result={result} />
            </ToolVisual>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Equilibrium temperature"
                value={`${format(result.equilibriumTemperatureK)} K`}
                detail={`${format(result.equilibriumTemperatureC)} °C`}
                icon={Thermometer}
              />
              <ToolMetric
                label="Absorbed power"
                value={`${format(result.absorbedPowerW)} W`}
                detail={`${format(result.radiatingAreaM2)} m² radiating area`}
                icon={Zap}
              />
              <ToolMetric
                label="Emitted flux"
                value={`${format(result.emittedFluxWm2)} W/m²`}
                detail="absorbed power divided by area"
                icon={Waves}
              />
              <ToolMetric
                label="Emissivity"
                value={format(result.emissivity, 3)}
                detail="Stefan–Boltzmann emission factor"
                icon={Gauge}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the radiation balance.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
