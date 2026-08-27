"use client";

import { Fuel, Timer, Zap } from "lucide-react";

import { calculateRocketBurnTime } from "@packages/backend/tools/logic/rocket-burn-time";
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
import RocketBurnTimeVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "thrustN", label: "Thrust", unit: "N", defaultValue: "450000" },
  { key: "specificImpulseS", label: "Specific impulse", unit: "s", defaultValue: "320" },
  { key: "propellantMassKg", label: "Propellant mass", unit: "kg", defaultValue: "90000" },
];

export default function RocketBurnTimePage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateRocketBurnTime({
        thrustN: values.thrustN,
        specificImpulseS: values.specificImpulseS,
        propellantMassKg: values.propellantMassKg,
      }),
  });

  return (
    <ToolPage toolKey="rocket-burn-time">
      <ToolConsole>
        <NumericToolFields toolKey="rocket-burn-time" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Burn time"
                value={`${format(result.burnTimeS)} s`}
                detail={`${format(result.burnTimeS / 60)} min at steady thrust`}
                icon={Timer}
              />
              <ToolMetric
                label="Mass flow"
                value={`${format(result.massFlowKgS)} kg/s`}
                detail="from thrust / effective exhaust velocity"
                icon={Fuel}
              />
              <ToolMetric
                label="Total impulse"
                value={`${format(result.totalImpulseNs / 1_000_000)} MN s`}
                detail={`${format(result.effectiveExhaustVelocityMps / 1000)} km/s effective exhaust`}
                icon={Zap}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="rocket-burn-time result">
        {result ? (
          <ToolVisual
            title="Propellant depletion timeline"
            label={`${format(result.burnTimeS / 60)} min burn`}
            description="Specific impulse sets the mass flow needed for the requested thrust; propellant mass then sets burn duration."
          >
            <RocketBurnTimeVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the burn timeline.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
