"use client";

import { Flame, Gauge } from "lucide-react";

import { estimateSuttonGravesHeating } from "@packages/backend/tools/logic/reentry-heating-corridor";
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
import ReentryHeatingVisualization from "./visualization";

const format = (value: number, digits = 3) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "densityKgM3", label: "Atmospheric density", unit: "kg/m3", defaultValue: "0.0004" },
  { key: "velocityMps", label: "Entry velocity", unit: "m/s", defaultValue: "7500" },
  { key: "noseRadiusM", label: "Nose radius", unit: "m", defaultValue: "0.5" },
];

export default function ReentryHeatingCorridorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      estimateSuttonGravesHeating({
        densityKgM3: values.densityKgM3,
        velocityMps: values.velocityMps,
        noseRadiusM: values.noseRadiusM,
      }),
  });

  return (
    <ToolPage toolKey="reentry-heating-corridor">
      <ToolConsole>
        <NumericToolFields toolKey="reentry-heating-corridor" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Heating rate"
                value={`${format(result.heatingRateWcm2, 2)} W/cm2`}
                detail={`${format(result.heatingRateMwM2)} MW/m2`}
                icon={Flame}
              />
              <ToolMetric
                label="Entry speed"
                value={`${format(result.velocityMps / 1000, 2)} km/s`}
                detail={`Rn ${format(result.noseRadiusM, 2)} m`}
                icon={Gauge}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="reentry-heating-corridor result">
        {result ? (
          <ToolVisual
            title="Stagnation-point heating"
            label={`${format(result.heatingRateMwM2, 2)} MW/m2`}
            description="Sutton-Graves heating rises with atmospheric density and the cube of entry velocity."
          >
            <ReentryHeatingVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the reentry-heating diagram.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
