"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { Gauge, Plane, Scale } from "lucide-react";

import { calculateWingLoadingStallSpeed } from "@packages/backend/tools/logic/wing-loading-stall-speed";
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
import WingLoadingStallSpeedVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "aircraftMassKg", label: "Aircraft mass", unit: "kg", defaultValue: "1200" },
  { key: "wingAreaM2", label: "Wing area", unit: "m2", defaultValue: "16.2" },
  { key: "densityKgM3", label: "Air density", unit: "kg/m3", defaultValue: "1.225" },
  { key: "maximumLiftCoefficient", label: "Maximum lift coefficient", unit: "CLmax", defaultValue: "1.5" },
  { key: "speedFactor", label: "Operating speed factor", unit: "x Vs", defaultValue: "1.3" },
];

export default function WingLoadingStallSpeedPage() {
  const units = useToolUnits();
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateWingLoadingStallSpeed({
        aircraftMassKg: values.aircraftMassKg,
        wingAreaM2: values.wingAreaM2,
        densityKgM3: values.densityKgM3,
        maximumLiftCoefficient: values.maximumLiftCoefficient,
        speedFactor: values.speedFactor,
      }),
  });

  return (
    <ToolPage toolKey="wing-loading-stall-speed">
      <ToolConsole>
        <NumericToolFields toolKey="wing-loading-stall-speed" fields={fields} columns="one" />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="wing-loading-stall-speed result">
        {result ? (
          <>
            <ToolVisual
              title="Wing loading to stall margin"
              label={`W/S ${units.format(result.wingLoadingNm2, "N/m2", 0)}`}
              description="At the stall boundary, maximum lift equals weight; added speed reduces the required lift coefficient."
            >
              <WingLoadingStallSpeedVisualization result={result} />
            </ToolVisual>

            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Stall speed"
                value={`${units.format(result.stallSpeedMps, "m/s", 2)}`}
                detail={`${units.format(result.stallSpeedKt, "kt", 1)} at CLmax`}
                icon={Gauge}
              />
              <ToolMetric
                label="Wing loading"
                value={`${units.format(result.wingLoadingNm2, "N/m2", 2)}`}
                detail={`${units.format(result.wingLoadingKgM2, "kg/m2", 1)} mass loading`}
                icon={Scale}
              />
              <ToolMetric
                label="Operating speed"
                value={`${units.format(result.operatingSpeedMps, "m/s", 2)}`}
                detail={`${format(result.speedFactor)} x stall speed`}
                icon={Plane}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the stall-margin diagram.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
