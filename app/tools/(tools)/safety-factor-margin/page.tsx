"use client";

import { Gauge, ShieldCheck, Target } from "lucide-react";
import { useState } from "react";

import { calculateSafetyFactor } from "@packages/backend/tools/logic/safety-factor-margin";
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
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateMargin(allowableStressMpa: string, appliedStressMpa: string) {
  try {
    const allowable = Number.parseFloat(allowableStressMpa);
    const applied = Number.parseFloat(appliedStressMpa);
    if (Number.isNaN(allowable) || Number.isNaN(applied)) {
      throw new Error("Enter valid allowable and applied stress values.");
    }
    return {
      result: calculateSafetyFactor({ allowableStressMpa: allowable, appliedStressMpa: applied }),
      error: null,
    };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate safety factor.",
    };
  }
}

export default function SafetyFactorCalculatorPage() {
  const [allowableStressMpa, setAllowableStressMpa] = useState("300");
  const [appliedStressMpa, setAppliedStressMpa] = useState("120");

  const { result, error } = calculateMargin(allowableStressMpa, appliedStressMpa);

  const statusLabel = result
    ? result.status === "positive-margin"
      ? "Reserve remains"
      : result.status === "zero-margin"
        ? "At allowable"
        : "Over allowable"
    : null;

  return (
    <ToolPage toolKey="safety-factor-margin">
      <ToolConsole>
        <div className="grid gap-4 sm:grid-cols-2">
          <ToolNumberField
            id="safety-factor-allowable-stress"
            label="Allowable stress"
            unit="MPa"
            min="0.001"
            step="1"
            value={allowableStressMpa}
            onChange={(event) => setAllowableStressMpa(event.target.value)}
          />
          <ToolNumberField
            id="safety-factor-applied-stress"
            label="Applied stress"
            unit="MPa"
            min="0.001"
            step="1"
            value={appliedStressMpa}
            onChange={(event) => setAppliedStressMpa(event.target.value)}
          />
        </div>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Factor of safety"
                value={format(result.factorOfSafety, 3)}
                detail="allowable / applied"
                icon={ShieldCheck}
              />
              <ToolMetric
                label="Margin of safety"
                value={format(result.marginOfSafety, 3)}
                detail="factor of safety − 1"
                icon={Gauge}
              />
              <ToolMetric
                label="Utilization"
                value={format(result.utilization, 3)}
                detail="applied / allowable"
                icon={Target}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="safety-factor-margin result">
        {result ? (
          <ToolVisual
            title="Stress reserve"
            label={statusLabel}
            description="Applied stress is positioned against the allowable limit and the remaining reserve."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the stress reserve.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
