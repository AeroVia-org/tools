"use client";

import { Antenna, RadioTower, ScanLine, Waves } from "lucide-react";
import { useState } from "react";

import { calculateUniformLinearArray } from "@packages/backend/tools/logic/antenna-array";
import { FieldGroup } from "@packages/ui/components/ui/field";
import { Separator } from "@packages/ui/components/ui/separator";
import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolNumberField,
  ToolOutput,
  ToolPage,
  ToolVisual,
} from "../../components/tool-page";
import { AntennaArrayVisualization } from "./visualization";

const format = (value: number | null, digits = 2) =>
  value === null
    ? "not resolved"
    : new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateArrayState(values: { elementCount: string; spacing: string; steeringAngle: string }) {
  try {
    const parsed = {
      elementCount: Number.parseInt(values.elementCount, 10),
      spacingWavelengths: Number.parseFloat(values.spacing),
      steeringAngleDeg: Number.parseFloat(values.steeringAngle),
    };
    if (Object.values(parsed).some(Number.isNaN)) {
      throw new Error("Please enter valid element count, spacing, and steering angle values.");
    }
    return { result: calculateUniformLinearArray(parsed), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate the antenna array pattern.",
    };
  }
}

export default function AntennaArrayCalculatorPage() {
  const [elementCount, setElementCount] = useState("8");
  const [spacing, setSpacing] = useState("0.5");
  const [steeringAngle, setSteeringAngle] = useState("20");

  const { result, error } = calculateArrayState({ elementCount, spacing, steeringAngle });

  return (
    <ToolPage toolKey="antenna-array">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="elements"
            label="Elements"
            unit="N"
            min="2"
            step="1"
            value={elementCount}
            onChange={(event) => setElementCount(event.target.value)}
          />
          <ToolNumberField
            id="spacing"
            label="Spacing"
            unit="λ"
            value={spacing}
            onChange={(event) => setSpacing(event.target.value)}
          />
          <ToolNumberField
            id="steering"
            label="Steering angle"
            unit="deg"
            value={steeringAngle}
            onChange={(event) => setSteeringAngle(event.target.value)}
          />
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Steering phase"
                value={`${format(result.progressivePhaseDeg, 2)} deg`}
                detail={`main beam ${format(result.steeringAngleDeg, 1)} deg`}
                icon={Waves}
              />
              <ToolMetric
                label="Approx. directivity"
                value={`${format(result.approximateDirectivityDbi, 2)} dBi`}
                detail={`${result.elementCount} uniform isotropic elements`}
                icon={Antenna}
              />
              <ToolMetric
                label="Half-power beamwidth"
                value={`${format(result.halfPowerBeamwidthDeg, 2)} deg`}
                detail={`first-null ${format(result.firstNullBeamwidthDeg, 2)} deg`}
                icon={ScanLine}
              />
              <ToolMetric
                label="Grating lobes"
                value={result.hasVisibleGratingLobe ? "Possible" : "Not visible"}
                detail={`spacing ${format(result.spacingWavelengths, 2)} λ`}
                icon={RadioTower}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="antenna-array result">
        {result ? (
          <ToolVisual
            title="Beam steering and array factor"
            label={`${result.elementCount} elements · ${format(result.spacingWavelengths, 2)} λ`}
            description="Element spacing and phase tilt the main lobe."
          >
            <AntennaArrayVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the array pattern.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
