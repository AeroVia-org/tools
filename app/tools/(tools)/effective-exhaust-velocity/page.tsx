"use client";

import { Fuel, Gauge, Zap } from "lucide-react";

import { calculateEffectiveExhaustVelocity } from "@packages/backend/tools/logic/effective-exhaust-velocity";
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
import EffectiveExhaustVelocityVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "specificImpulseS", label: "Specific impulse", unit: "s", defaultValue: "330" },
  { key: "thrustN", label: "Thrust", unit: "N", defaultValue: "100000" },
];

export default function EffectiveExhaustVelocityPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateEffectiveExhaustVelocity({
        specificImpulseS: values.specificImpulseS,
        thrustN: values.thrustN,
      }),
  });

  return (
    <ToolPage toolKey="effective-exhaust-velocity">
      <ToolConsole>
        <NumericToolFields toolKey="effective-exhaust-velocity" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Exhaust velocity"
                value={`${format(result.effectiveExhaustVelocityMps / 1000)} km/s`}
                detail={`${format(result.effectiveExhaustVelocityMps, 0)} m/s from Isp × g₀`}
                icon={Gauge}
              />
              <ToolMetric
                label="Mass flow"
                value={`${format(result.massFlowKgS)} kg/s`}
                detail={`${format(result.thrustN / 1000, 1)} kN divided by effective velocity`}
                icon={Fuel}
              />
              <ToolMetric
                label="Jet power"
                value={`${format(result.jetPowerW / 1_000_000)} MW`}
                detail="ideal exhaust kinetic power"
                icon={Zap}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="effective-exhaust-velocity result">
        {result ? (
          <ToolVisual
            title="Specific impulse to velocity"
            label={`${format(result.effectiveExhaustVelocityMps / 1000)} km/s`}
            description="Specific impulse becomes equivalent exhaust velocity when multiplied by standard gravity."
          >
            <EffectiveExhaustVelocityVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the exhaust relationship.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
