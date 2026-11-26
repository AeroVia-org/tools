"use client";

import { useToolUnits } from "../../components/use-tool-units";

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
  const units = useToolUnits();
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
              label={`${units.format(result.equilibriumTemperatureK, "K", 1)}`}
              description="Surface temperature settles where absorbed power equals emitted thermal radiation."
            >
              <ThermalRadiationBalanceVisualization result={result} />
            </ToolVisual>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Equilibrium temperature"
                value={`${units.format(result.equilibriumTemperatureK, "K", 2)}`}
                detail={`${units.format(result.equilibriumTemperatureC, "°C", 2)}`}
                icon={Thermometer}
              />
              <ToolMetric
                label="Absorbed power"
                value={`${units.format(result.absorbedPowerW, "W", 2)}`}
                detail={`${units.format(result.radiatingAreaM2, "m²", 2)} radiating area`}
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
