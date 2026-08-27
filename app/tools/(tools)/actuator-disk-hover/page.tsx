"use client";

import { Gauge, Wind, Zap } from "lucide-react";

import { calculateActuatorDiskHover } from "@packages/backend/tools/logic/actuator-disk-hover";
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
import ActuatorDiskHoverVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "thrustN", label: "Required thrust", unit: "N", defaultValue: "120" },
  { key: "rotorDiameterM", label: "Rotor diameter", unit: "m", defaultValue: "1.2" },
  { key: "densityKgM3", label: "Air density", unit: "kg/m3", defaultValue: "1.225" },
  { key: "figureOfMerit", label: "Figure of merit", unit: "0–1", defaultValue: "0.72" },
];

export default function ActuatorDiskHoverPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateActuatorDiskHover({
        thrustN: values.thrustN,
        rotorDiameterM: values.rotorDiameterM,
        densityKgM3: values.densityKgM3,
        figureOfMerit: values.figureOfMerit,
      }),
  });

  return (
    <ToolPage toolKey="actuator-disk-hover">
      <ToolConsole>
        <NumericToolFields toolKey="actuator-disk-hover" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Hover power"
                value={`${format(result.actualPowerW)} W`}
                detail={`${format(result.idealPowerW, 0)} W ideal · FM ${format(result.figureOfMerit)}`}
                icon={Zap}
              />
              <ToolMetric label="Induced velocity" value={`${format(result.inducedVelocityMps)} m/s`} icon={Wind} />
              <ToolMetric
                label="Disk loading"
                value={`${format(result.diskLoadingNm2)} N/m²`}
                detail={`${format(result.diskAreaM2)} m² disk area`}
                icon={Gauge}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="actuator-disk-hover result">
        {result ? (
          <ToolVisual
            title="Hover streamtube"
            description="The rotor draws a wide streamtube through the disk and leaves a faster, contracted wake."
          >
            <ActuatorDiskHoverVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the hover diagram.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
