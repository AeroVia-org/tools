"use client";

import { Activity, Gauge, Zap } from "lucide-react";

import { calculateReactionWheelSizing } from "@packages/backend/tools/logic/reaction-wheel-sizing";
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
import ReactionWheelSizingVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "controlTorqueNm", label: "Control torque", unit: "N m", defaultValue: "0.08" },
  { key: "torqueDurationS", label: "Torque duration", unit: "s", defaultValue: "120" },
  { key: "maximumWheelSpeedRpm", label: "Maximum wheel speed", unit: "rpm", defaultValue: "5000" },
  { key: "momentumMarginPercent", label: "Momentum margin", unit: "%", defaultValue: "25" },
];

export default function ReactionWheelSizingPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateReactionWheelSizing({
        controlTorqueNm: values.controlTorqueNm,
        torqueDurationS: values.torqueDurationS,
        maximumWheelSpeedRpm: values.maximumWheelSpeedRpm,
        momentumMarginPercent: values.momentumMarginPercent,
      }),
  });

  return (
    <ToolPage toolKey="reaction-wheel-sizing">
      <ToolConsole>
        <NumericToolFields toolKey="reaction-wheel-sizing" fields={fields} />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Wheel inertia"
                value={`${format(result.requiredWheelInertiaKgM2, 4)} kg m²`}
                detail="minimum inertia at maximum speed"
                icon={Gauge}
              />
              <ToolMetric
                label="Momentum capacity"
                value={`${format(result.requiredMomentumNms)} N m s`}
                detail={`${format(result.momentumMarginPercent, 1)}% margin included`}
                icon={Activity}
              />
              <ToolMetric
                label="Stored energy"
                value={`${format(result.storedEnergyJ)} J`}
                detail={`${format(result.storedEnergyWh, 3)} Wh at max speed`}
                icon={Zap}
              />
            </ToolMetrics>
            <div className="border-border/70 mt-6 grid gap-3 border-t pt-5 text-sm">
              <DetailRow label="Commanded angular impulse" value={`${format(result.angularImpulseNms)} N m s`} />
              <DetailRow label="Momentum headroom" value={`${format(result.momentumMarginNms)} N m s`} />
              <DetailRow label="Maximum wheel speed" value={`${format(result.wheelSpeedRadS)} rad/s`} />
            </div>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="reaction-wheel-sizing result">
        {result ? (
          <ToolVisual
            title="Momentum accumulation"
            label={`${format(result.torqueDurationS, 0)} s slew`}
            description="Applied torque builds stored momentum toward the wheel capacity, including the selected margin."
          >
            <ReactionWheelSizingVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the momentum build-up.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border/70 flex min-w-0 items-center justify-between gap-4 border-b pb-2 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground font-mono font-semibold tabular-nums">{value}</span>
    </div>
  );
}
