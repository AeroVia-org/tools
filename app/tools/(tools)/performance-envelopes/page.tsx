"use client";

import { convertToolInput } from "../../components/tool-canonical-number-field";

import { useToolUnits } from "../../components/use-tool-units";

import { ArrowUpDown, Crosshair, Gauge, TrendingDown } from "lucide-react";
import { useState } from "react";

import { calculateStallSpeedForLoad, calculateVnEnvelope } from "@packages/backend/tools/logic/performance-envelopes";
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
  ToolQuantityField,
  ToolVisual,
} from "../../components/tool-page";
import { useToolUnitPreference } from "../../components/use-tool-unit-preference";
import { PerformanceEnvelopeVisualization } from "./visualization";

type SpeedUnit = "m/s" | "kt";

type FormState = {
  stallSpeed: string;
  stallSpeedUnit: SpeedUnit;
  positiveLimitLoadFactor: string;
  negativeLimitLoadFactor: string;
  designDiveSpeed: string;
  designDiveSpeedUnit: SpeedUnit;
  selectedLoadFactor: string;
};

const MPS_TO_KT = 1.9438444924406;
const KT_TO_MPS = 0.51444444444444;
const speedUnits = [
  { value: "m/s", label: "m/s" },
  { value: "kt", label: "kt" },
];

function formatInputValue(value: number) {
  return String(Number(value.toPrecision(12)));
}

function speedToMps(value: number, unit: SpeedUnit) {
  return unit === "kt" ? value * KT_TO_MPS : value;
}

function getDefaultForm(unitSystem: "metric" | "imperial"): FormState {
  const unit = unitSystem === "imperial" ? "kt" : "m/s";
  return {
    stallSpeed: formatInputValue(unit === "kt" ? 50 * MPS_TO_KT : 50),
    stallSpeedUnit: unit,
    positiveLimitLoadFactor: "3.8",
    negativeLimitLoadFactor: "-1.52",
    designDiveSpeed: formatInputValue(unit === "kt" ? 160 * MPS_TO_KT : 160),
    designDiveSpeedUnit: unit,
    selectedLoadFactor: "2.5",
  };
}

export default function PerformanceEnvelopesPage() {
  const units = useToolUnits();
  const { unitSystem } = useToolUnitPreference();
  const defaults = getDefaultForm(unitSystem);
  const [editedForm, setEditedForm] = useState<FormState | null>(null);
  const form = editedForm ?? defaults;

  const updateForm = (changes: Partial<FormState>) => {
    setEditedForm((current) => ({ ...(current ?? defaults), ...changes }));
  };

  const { envelope, selectedStall, error } = (() => {
    const parsed = {
      stallSpeedMps: speedToMps(Number.parseFloat(form.stallSpeed), form.stallSpeedUnit),
      positiveLimitLoadFactor: Number.parseFloat(form.positiveLimitLoadFactor),
      negativeLimitLoadFactor: Number.parseFloat(form.negativeLimitLoadFactor),
      designDiveSpeedMps: speedToMps(Number.parseFloat(form.designDiveSpeed), form.designDiveSpeedUnit),
      selectedLoadFactor: Number.parseFloat(form.selectedLoadFactor),
    };

    if (Object.values(parsed).some((value) => !Number.isFinite(value))) {
      return {
        envelope: null,
        selectedStall: null,
        error: "Enter valid numbers for every envelope input.",
      };
    }

    try {
      return {
        envelope: calculateVnEnvelope(parsed),
        selectedStall: calculateStallSpeedForLoad({
          stallSpeedMps: parsed.stallSpeedMps,
          loadFactor: parsed.selectedLoadFactor,
        }),
        error: null as string | null,
      };
    } catch (caughtError) {
      return {
        envelope: null,
        selectedStall: null,
        error: caughtError instanceof Error ? caughtError.message : "Unable to calculate the performance envelope.",
      };
    }
  })();

  return (
    <ToolPage toolKey="performance-envelopes">
      <ToolConsole>
        <FieldGroup>
          <ToolQuantityField
            id="stall-speed"
            label="1g stall speed"
            min={0}
            step="any"
            value={form.stallSpeed}
            unit={form.stallSpeedUnit}
            units={speedUnits}
            onChange={(event) => updateForm({ stallSpeed: event.target.value })}
            onUnitChange={(unit) =>
              updateForm({
                stallSpeed: convertToolInput(form.stallSpeed, form.stallSpeedUnit, unit),
                stallSpeedUnit: unit as SpeedUnit,
              })
            }
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <ToolNumberField
              id="positive-limit"
              label="Positive limit load"
              unit="g"
              step="0.1"
              value={form.positiveLimitLoadFactor}
              onChange={(event) => updateForm({ positiveLimitLoadFactor: event.target.value })}
            />
            <ToolNumberField
              id="negative-limit"
              label="Negative limit load"
              unit="g"
              step="0.1"
              value={form.negativeLimitLoadFactor}
              onChange={(event) => updateForm({ negativeLimitLoadFactor: event.target.value })}
            />
          </div>
          <ToolQuantityField
            id="dive-speed"
            label="Design dive speed"
            min={0}
            step="any"
            value={form.designDiveSpeed}
            unit={form.designDiveSpeedUnit}
            units={speedUnits}
            onChange={(event) => updateForm({ designDiveSpeed: event.target.value })}
            onUnitChange={(unit) =>
              updateForm({
                designDiveSpeed: convertToolInput(form.designDiveSpeed, form.designDiveSpeedUnit, unit),
                designDiveSpeedUnit: unit as SpeedUnit,
              })
            }
          />
          <ToolNumberField
            id="selected-load"
            label="Selected load factor"
            unit="g"
            step="0.1"
            value={form.selectedLoadFactor}
            onChange={(event) => updateForm({ selectedLoadFactor: event.target.value })}
          />
        </FieldGroup>

        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput>
        {envelope && selectedStall ? (
          <>
            <ToolVisual
              title="Maneuver V-n envelope"
              label={`Vₐ ${units.format(envelope.maneuverSpeedMps, "m/s", 1)}`}
              description="Stall boundaries rise with speed until the structural load limits define the envelope."
            >
              <PerformanceEnvelopeVisualization envelope={envelope} selectedStall={selectedStall} />
            </ToolVisual>

            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Maneuver speed"
                value={`${units.format(envelope.maneuverSpeedMps, "m/s", 1)}`}
              />
              <ToolMetric
                icon={ArrowUpDown}
                label="Load limits"
                value={`+${envelope.positiveLimitLoadFactor.toFixed(1)} / ${envelope.negativeLimitLoadFactor.toFixed(1)} g`}
              />
              <ToolMetric
                icon={Crosshair}
                label="Selected stall"
                value={`${units.format(selectedStall.requiredSpeedMps, "m/s", 1)}`}
                detail={`${selectedStall.loadFactor.toFixed(2)} g`}
              />
              <ToolMetric
                icon={TrendingDown}
                label="Negative stall"
                value={`${units.format(envelope.negativeStallSpeedMps, "m/s", 1)}`}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Enter valid inputs to calculate the V-n envelope.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
