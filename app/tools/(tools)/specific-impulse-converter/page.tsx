"use client";

import { Activity, Gauge, MoveRight, Rocket } from "lucide-react";
import { useState } from "react";

import {
  convertSpecificImpulse,
  getCommonSpecificImpulseValues,
  type SpecificImpulseUnit,
} from "@packages/backend/tools/logic/specific-impulse-converter";
import { Button } from "@packages/ui/components/ui/button";
import { FieldGroup } from "@packages/ui/components/ui/field";
import { Separator } from "@packages/ui/components/ui/separator";

import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolOutput,
  ToolPage,
  ToolQuantityField,
  ToolVisual,
} from "../../components/tool-page";
import { SpecificImpulseVisualization } from "./visualization";

const impulseUnits = ["seconds", "m/s", "ft/s", "km/s"].map((value) => ({ value, label: value }));
const format = (value: number, digits = 3) =>
  Math.abs(value) < 0.001
    ? value.toExponential(digits)
    : value.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });

function calculateImpulseState(value: string, unit: SpecificImpulseUnit) {
  try {
    const parsed = Number.parseFloat(value);
    if (Number.isNaN(parsed)) throw new Error("Enter a valid specific impulse value.");
    return { results: convertSpecificImpulse(parsed, unit), error: null };
  } catch (error) {
    return { results: null, error: error instanceof Error ? error.message : "Unable to convert specific impulse." };
  }
}

export default function SpecificImpulseConverterPage() {
  const [inputValue, setInputValue] = useState("350");
  const [inputUnit, setInputUnit] = useState<SpecificImpulseUnit>("seconds");
  const commonValues = getCommonSpecificImpulseValues();
  const { results, error } = calculateImpulseState(inputValue, inputUnit);

  return (
    <ToolPage toolKey="specific-impulse-converter">
      <ToolConsole>
        <FieldGroup>
          <ToolQuantityField
            id="specific-impulse-value"
            label="Specific impulse"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            unit={inputUnit}
            units={impulseUnits}
            onUnitChange={(value) => setInputUnit(value as SpecificImpulseUnit)}
          />
        </FieldGroup>
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {commonValues.map((item) => (
            <Button
              key={item.application}
              type="button"
              variant="outline"
              className="h-auto min-w-0 justify-start p-3 text-left"
              onClick={() => {
                setInputValue(item.value.toString());
                setInputUnit(item.unit);
              }}
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{item.application}</span>
                <span className="text-muted-foreground block text-xs">
                  {item.value} {item.unit}
                </span>
              </span>
            </Button>
          ))}
        </div>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Specific impulse result">
        {results ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Specific impulse scale"
              label={`${format(results.seconds, 1)} s`}
              description="The existing engine and reference scale connects specific impulse in seconds with effective exhaust velocity."
            >
              <SpecificImpulseVisualization result={results} references={commonValues} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Rocket}
                label="Performance category"
                value={results.performanceCategory}
                detail={results.typicalApplications.join(", ")}
              />
              <ToolMetric
                icon={Gauge}
                label="Specific impulse"
                value={`${format(results.seconds, 1)} s`}
                detail="Standard gravity-based unit"
              />
              <ToolMetric
                icon={MoveRight}
                label="Effective exhaust velocity"
                value={`${format(results.metersPerSecond, 1)} m/s`}
                detail={`${format(results.kilometersPerSecond, 3)} km/s`}
              />
              <ToolMetric
                icon={Activity}
                label="Thrust per mass flow"
                value={`${format(results.thrustPerMassFlow, 1)} N/(kg/s)`}
                detail={`${format(results.feetPerSecond, 1)} ft/s equivalent`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the input to restore the specific-impulse visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
