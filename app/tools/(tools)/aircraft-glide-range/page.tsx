"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { Clock, MoveDown, Ruler } from "lucide-react";

import { calculateAircraftGlideRange } from "@packages/backend/tools/logic/aircraft-glide-range";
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
import AircraftGlideRangeVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "altitudeM", label: "Altitude available", unit: "m", defaultValue: "1500" },
  { key: "liftToDragRatio", label: "Lift-to-drag ratio", unit: "L/D", defaultValue: "12" },
  { key: "glideSpeedMps", label: "Glide speed", unit: "m/s", defaultValue: "38" },
  { key: "windComponentMps", label: "Tailwind component", unit: "m/s", defaultValue: "0" },
];

export default function AircraftGlideRangePage() {
  const units = useToolUnits();
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateAircraftGlideRange({
        altitudeM: values.altitudeM,
        liftToDragRatio: values.liftToDragRatio,
        glideSpeedMps: values.glideSpeedMps,
        windComponentMps: values.windComponentMps,
      }),
  });

  return (
    <ToolPage toolKey="aircraft-glide-range">
      <ToolConsole>
        <NumericToolFields toolKey="aircraft-glide-range" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Glide range"
                value={`${units.format(result.glideRangeKm, "km", 2)}`}
                detail={`${units.format(result.groundSpeedMps, "m/s", 1)} groundspeed`}
                icon={Ruler}
              />
              <ToolMetric label="Sink rate" value={`${units.format(result.sinkRateMps, "m/s", 2)}`} icon={MoveDown} />
              <ToolMetric
                label="Glide time"
                value={`${format(result.glideTimeS / 60)} min`}
                detail={`${units.format(result.altitudeM, "m", 0)} altitude available`}
                icon={Clock}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="aircraft-glide-range result">
        {result ? (
          <ToolVisual
            title="Glide reach"
            description="The solid profile follows the ground track; a dashed still-air path appears when wind shifts touchdown."
          >
            <AircraftGlideRangeVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the glide geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
