"use client";

import { Clock3, Gauge, Ruler } from "lucide-react";

import { calculatePhasingManeuverCalculator } from "@packages/backend/tools/logic/phasing-maneuver";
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
import PhasingManeuverCalculatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "circularOrbitRadiusKm", label: "Circular orbit radius", unit: "km", defaultValue: "6778.137" },
  { key: "desiredPhaseChangeDeg", label: "Desired phase change", unit: "deg", defaultValue: "30" },
  {
    key: "gravitationalParameterKm3S2",
    label: "Gravitational parameter",
    unit: "km3/s2",
    defaultValue: "398600.4418",
  },
];

export default function PhasingManeuverCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculatePhasingManeuverCalculator({
        circularOrbitRadiusKm: values.circularOrbitRadiusKm,
        desiredPhaseChangeDeg: values.desiredPhaseChangeDeg,
        gravitationalParameterKm3S2: values.gravitationalParameterKm3S2,
      }),
  });

  return (
    <ToolPage toolKey="phasing-maneuver">
      <ToolConsole>
        <NumericToolFields toolKey="phasing-maneuver" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Total delta-v"
                value={`${format(result.totalDeltaVms)} m/s`}
                detail="two equal tangent burns"
                icon={Gauge}
              />
              <ToolMetric
                label="Phasing period"
                value={`${format(result.phasingPeriodS / 60)} min`}
                detail={`${format((result.phasingPeriodS / result.circularPeriodS - 1) * 100)}% versus circular`}
                icon={Clock3}
              />
              <ToolMetric
                label="Phasing semi-major axis"
                value={`${format(result.phasingSemiMajorAxisKm)} km`}
                detail={
                  result.phasingSemiMajorAxisKm >= result.circularOrbitRadiusKm
                    ? "higher, slower loop"
                    : "lower, faster loop"
                }
                icon={Ruler}
              />
            </ToolMetrics>
            <div className="border-border/70 mt-6 grid gap-3 border-t pt-5 text-sm">
              <DetailRow label="Circular period" value={`${format(result.circularPeriodS / 60)} min`} />
              <DetailRow label="Single burn" value={`${format(result.singleBurnDeltaVms)} m/s`} />
            </div>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="phasing-maneuver result">
        {result ? (
          <ToolVisual
            title="One-loop phasing geometry"
            label={`${format(result.totalDeltaVms)} m/s total`}
            description="The chaser completes one temporary orbit and returns after the target has shifted phase."
          >
            <PhasingManeuverCalculatorVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the phasing geometry.</ToolEmpty>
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
