"use client";

import { Gauge, Orbit } from "lucide-react";
import { useState } from "react";

import { calculatePlaneChangeDeltaV } from "@packages/backend/tools/logic/plane-change-optimizer";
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

function calculatePlaneChangeState(values: {
  initialInclinationDeg: string;
  finalInclinationDeg: string;
  raanChangeDeg: string;
  burnVelocityKms: string;
}) {
  try {
    const parsed = {
      initialInclinationDeg: Number.parseFloat(values.initialInclinationDeg),
      finalInclinationDeg: Number.parseFloat(values.finalInclinationDeg),
      raanChangeDeg: Number.parseFloat(values.raanChangeDeg),
      burnVelocityKms: Number.parseFloat(values.burnVelocityKms),
    };
    if (Object.values(parsed).some(Number.isNaN)) {
      throw new Error("Enter valid inclination, RAAN, and burn velocity values.");
    }
    return { result: calculatePlaneChangeDeltaV(parsed), error: null };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate plane-change delta-v.",
    };
  }
}

export default function PlaneChangeOptimizerPage() {
  const [initialInclinationDeg, setInitialInclinationDeg] = useState("28.5");
  const [finalInclinationDeg, setFinalInclinationDeg] = useState("0");
  const [raanChangeDeg, setRaanChangeDeg] = useState("0");
  const [burnVelocityKms, setBurnVelocityKms] = useState("7.8");
  const { result, error } = calculatePlaneChangeState({
    initialInclinationDeg,
    finalInclinationDeg,
    raanChangeDeg,
    burnVelocityKms,
  });

  return (
    <ToolPage toolKey="plane-change-optimizer">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="plane-change-initial-inclination"
            label="Initial inclination"
            unit="deg"
            value={initialInclinationDeg}
            min="0"
            max="180"
            step="0.1"
            onChange={(event) => setInitialInclinationDeg(event.target.value)}
          />
          <ToolNumberField
            id="plane-change-final-inclination"
            label="Final inclination"
            unit="deg"
            value={finalInclinationDeg}
            min="0"
            max="180"
            step="0.1"
            onChange={(event) => setFinalInclinationDeg(event.target.value)}
          />
          <ToolNumberField
            id="plane-change-raan"
            label="RAAN change"
            unit="deg"
            value={raanChangeDeg}
            step="0.1"
            onChange={(event) => setRaanChangeDeg(event.target.value)}
          />
          <ToolNumberField
            id="plane-change-velocity"
            label="Burn velocity"
            unit="km/s"
            value={burnVelocityKms}
            min="0.001"
            step="0.1"
            onChange={(event) => setBurnVelocityKms(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Plane change result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Orbital plane rotation"
              label={`${format(result.planeChangeAngleDeg, 3)} deg`}
              description="The existing view compares the initial and final orbital planes at the impulsive burn point."
            >
              <Visualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Delta-v"
                value={`${format(result.deltaVKms, 4)} km/s`}
                detail={`${format(result.deltaVMs, 1)} m/s`}
              />
              <ToolMetric
                icon={Orbit}
                label="Plane angle"
                value={`${format(result.planeChangeAngleDeg, 3)} deg`}
                detail="Between the initial and final orbital planes"
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the orbital-plane visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
