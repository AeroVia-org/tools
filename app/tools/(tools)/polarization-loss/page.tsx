"use client";

import { RadioTower, Signal, Split, Unplug } from "lucide-react";
import { useState } from "react";

import { calculateLinearPolarizationLoss } from "@packages/backend/tools/logic/polarization-loss";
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
import Visualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
const formatDb = (value: number | null, digits = 3) => (value === null ? "Infinite" : `${format(value, digits)} dB`);

function calculatePolarizationState(value: string) {
  try {
    const angle = Number.parseFloat(value);
    if (Number.isNaN(angle)) throw new Error("Enter a valid mismatch angle.");
    return { result: calculateLinearPolarizationLoss({ mismatchAngleDeg: angle }), error: null };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate polarization loss.",
    };
  }
}

export default function PolarizationLossCalculatorPage() {
  const [mismatchAngleDeg, setMismatchAngleDeg] = useState("45");
  const { result, error } = calculatePolarizationState(mismatchAngleDeg);

  return (
    <ToolPage toolKey="polarization-loss">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="polarization-mismatch-angle"
            label="Polarization mismatch angle"
            unit="deg"
            value={mismatchAngleDeg}
            min="0"
            max="90"
            step="1"
            onChange={(event) => setMismatchAngleDeg(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Polarization loss result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Polarization alignment"
              label={`${format(result.mismatchAngleDeg, 1)} deg mismatch`}
              description="The existing view resolves the incident electric field into coupled and rejected components."
            >
              <Visualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Signal}
                label="Polarization loss"
                value={formatDb(result.polarizationLossDb)}
                detail={`${format(result.mismatchAngleDeg, 1)} deg mismatch`}
              />
              <ToolMetric
                icon={RadioTower}
                label="Power coupled"
                value={`${format(result.receivedPowerFraction * 100, 2)}%`}
                detail={`PLF ${format(result.polarizationLossFactor, 4)}`}
              />
              <ToolMetric
                icon={Unplug}
                label="Rejected component"
                value={`${format((1 - result.receivedPowerFraction) * 100, 2)}%`}
                detail="Orthogonal field component"
              />
              <ToolMetric
                icon={Split}
                label="Cross-polar isolation"
                value={result.crossPolarIsolationDb === null ? "None" : formatDb(result.crossPolarIsolationDb, 2)}
                detail="Rejected-to-coupled ratio"
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the input to restore the polarization visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
