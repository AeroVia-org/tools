"use client";

import { Orbit, RotateCw, Target } from "lucide-react";

import { calculateGroundTrackRepeatCycle } from "@packages/backend/tools/logic/ground-track-repeat-cycle";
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
import GroundTrackRepeatCycleVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "orbitalPeriodMinutes", label: "Orbital period", unit: "min", defaultValue: "98.6" },
  { key: "repeatDays", label: "Repeat interval", unit: "sidereal days", defaultValue: "3" },
  { key: "siderealDaySeconds", label: "Sidereal day", unit: "s", defaultValue: "86164.0905" },
];

export default function GroundTrackRepeatCyclePage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateGroundTrackRepeatCycle({
        orbitalPeriodMinutes: values.orbitalPeriodMinutes,
        repeatDays: values.repeatDays,
        siderealDaySeconds: values.siderealDaySeconds,
      }),
  });

  return (
    <ToolPage toolKey="ground-track-repeat-cycle">
      <ToolConsole>
        <NumericToolFields toolKey="ground-track-repeat-cycle" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Shift per orbit"
                value={`${format(result.longitudeShiftPerOrbitDeg)} deg`}
                detail="Earth rotation under each orbit"
                icon={RotateCw}
              />
              <ToolMetric
                label="Repeat orbit count"
                value={`${format(result.repeatOrbitCount, 0)} orbits`}
                detail={`${format(result.repeatDays)} sidereal days`}
                icon={Orbit}
              />
              <ToolMetric
                label="Closure error"
                value={`${format(result.repeatErrorLongitudeDeg)} deg`}
                detail="residual longitude miss"
                icon={Target}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="ground-track-repeat-cycle result">
        {result ? (
          <ToolVisual
            title="Ground-track repeat map"
            label={`${format(result.repeatOrbitCount, 0)} orbits`}
            description="Each orbit lands on a shifted longitude because Earth rotates beneath the orbital plane."
          >
            <GroundTrackRepeatCycleVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the repeat-track map.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
