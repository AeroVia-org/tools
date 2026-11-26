"use client";

import { ToolCanonicalNumberField } from "../../components/tool-canonical-number-field";
import { Activity, Timer, Waves } from "lucide-react";
import { useState } from "react";

import { calculateSingleDofNaturalFrequency } from "@packages/backend/tools/logic/natural-frequency";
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

function calculateNaturalFrequencyState(stiffnessValue: string, massValue: string, dampingValue: string) {
  try {
    const stiffness = Number.parseFloat(stiffnessValue);
    const mass = Number.parseFloat(massValue);
    const damping = Number.parseFloat(dampingValue);
    if ([stiffness, mass, damping].some(Number.isNaN)) {
      throw new Error("Enter valid stiffness, mass, and damping ratio values.");
    }
    return {
      result: calculateSingleDofNaturalFrequency({
        stiffnessNPerM: stiffness,
        massKg: mass,
        dampingRatio: damping,
      }),
      error: null,
    };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate natural frequency.",
    };
  }
}

export default function NaturalFrequencyCalculatorPage() {
  const [stiffnessNPerM, setStiffnessNPerM] = useState("20000");
  const [massKg, setMassKg] = useState("5");
  const [dampingRatio, setDampingRatio] = useState("0.02");
  const { result, error } = calculateNaturalFrequencyState(stiffnessNPerM, massKg, dampingRatio);

  return (
    <ToolPage toolKey="natural-frequency">
      <ToolConsole>
        <FieldGroup>
          <ToolCanonicalNumberField
            id="natural-frequency-stiffness"
            label="Stiffness"
            canonicalUnit="N/m"
            value={stiffnessNPerM}
            min="0.001"
            step="100"
            onValueChange={setStiffnessNPerM}
          />
          <ToolCanonicalNumberField
            id="natural-frequency-mass"
            label="Mass"
            canonicalUnit="kg"
            value={massKg}
            min="0.001"
            step="0.1"
            onValueChange={setMassKg}
          />
          <ToolNumberField
            id="natural-frequency-damping"
            label="Damping ratio"
            value={dampingRatio}
            min="0"
            max="2"
            step="0.01"
            onChange={(event) => setDampingRatio(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Natural frequency result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Mass-spring response"
              label={`${format(result.naturalFrequencyHz, 3)} Hz`}
              description="The existing oscillator view compares the undamped and damped motion for the selected system."
            >
              <Visualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Waves}
                label="Natural frequency"
                value={`${format(result.naturalFrequencyHz, 3)} Hz`}
                detail={`${format(result.naturalCircularFrequencyRadS, 3)} rad/s`}
              />
              <ToolMetric
                icon={Activity}
                label="Damped frequency"
                value={`${format(result.dampedFrequencyHz, 3)} Hz`}
                detail={`${format(result.dampedCircularFrequencyRadS, 3)} rad/s`}
              />
              <ToolMetric
                icon={Timer}
                label="Period"
                value={`${format(result.periodSeconds, 4)} s`}
                detail="Undamped period"
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the oscillator visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
