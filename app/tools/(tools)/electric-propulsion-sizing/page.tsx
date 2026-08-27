"use client";

import { Fuel, Gauge, Rocket, Timer } from "lucide-react";

import { sizeElectricPropulsion } from "@packages/backend/tools/logic/electric-propulsion-sizing";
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
import ElectricPropulsionVisualization from "./visualization";

const format = (value: number, digits = 3) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "inputPowerW", label: "Input power", unit: "W", defaultValue: "2000" },
  { key: "efficiency", label: "Thruster efficiency", unit: "0-1", defaultValue: "0.6" },
  { key: "specificImpulseS", label: "Specific impulse", unit: "s", defaultValue: "1600" },
  { key: "burnDurationDays", label: "Burn duration", unit: "days", defaultValue: "30" },
];

export default function ElectricPropulsionSizingPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      sizeElectricPropulsion({
        inputPowerW: values.inputPowerW,
        efficiency: values.efficiency,
        specificImpulseS: values.specificImpulseS,
        burnDurationDays: values.burnDurationDays,
      }),
  });

  return (
    <ToolPage toolKey="electric-propulsion-sizing">
      <ToolConsole>
        <NumericToolFields toolKey="electric-propulsion-sizing" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Thrust"
                value={`${format(result.thrustMn, 2)} mN`}
                detail={`${format(result.thrustN, 5)} N`}
                icon={Rocket}
              />
              <ToolMetric
                label="Propellant mass"
                value={`${format(result.propellantMassKg)} kg`}
                detail={`${format(result.burnDurationDays, 1)} day burn`}
                icon={Fuel}
              />
              <ToolMetric
                label="Total impulse"
                value={`${format(result.totalImpulseNs, 1)} N s`}
                detail={`Ve ${format(result.exhaustVelocityMps, 0)} m/s`}
                icon={Timer}
              />
              <ToolMetric
                label="Mass flow"
                value={`${format(result.massFlowKgS * 1e6)} mg/s`}
                detail="propellant throughput"
                icon={Gauge}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="electric-propulsion-sizing result">
        {result ? (
          <ToolVisual
            title="Electric thrust chain"
            label={`${format(result.thrustMn, 1)} mN`}
            description="Input power becomes jet power; exhaust velocity then trades thrust against propellant flow."
          >
            <ElectricPropulsionVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the electric-propulsion chain.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
