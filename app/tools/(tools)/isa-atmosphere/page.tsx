"use client";

import { convertToolInput } from "../../components/tool-canonical-number-field";

import { useToolUnits } from "../../components/use-tool-units";

import { Layers3, Ruler, Scale, Thermometer, Wind } from "lucide-react";
import { useState } from "react";

import {
  calculateIsaFromAltitude,
  calculateIsaFromPressure,
  calculateIsaFromTemperature,
  type IsaResult,
  type AtmosphereModel,
} from "@packages/backend/tools/logic/isa-atmosphere";
import {
  AtmtoPa,
  BartoPa,
  CtoK,
  FtoK,
  FttoM,
  HpatoPa,
  KmtoM,
  KtoC,
  KtoF,
  MitoM,
  PatoAtm,
} from "@packages/backend/utils/conversions";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import { Separator } from "@packages/ui/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@packages/ui/components/ui/toggle-group";

import {
  ToolConsole,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolOutput,
  ToolPage,
  ToolQuantityField,
  ToolVisual,
} from "../../components/tool-page";
import { useToolUnitPreference } from "../../components/use-tool-unit-preference";
import Visualization from "./visualization";

type InputType = "altitude" | "pressure" | "temperature";
type AltitudeUnit = "m" | "ft" | "km" | "mi";
type PressureUnit = "Pa" | "hPa" | "atm" | "bar";
type TemperatureUnit = "C" | "K" | "F";

type FormState = {
  inputType: InputType;
  model: AtmosphereModel;
  inputValue: string;
  // Preserve full SI precision across display-unit changes at closed endpoints.
  canonicalInputValue?: number;
  altitudeUnit: AltitudeUnit;
  pressureUnit: PressureUnit;
  temperatureUnit: TemperatureUnit;
};

const altitudeUnits = [
  { value: "m", label: "m" },
  { value: "ft", label: "ft" },
  { value: "km", label: "km" },
  { value: "mi", label: "mi" },
];

const pressureUnits = [
  { value: "hPa", label: "hPa" },
  { value: "Pa", label: "Pa" },
  { value: "atm", label: "atm" },
  { value: "bar", label: "bar" },
];

const temperatureUnits = [
  { value: "C", label: "°C" },
  { value: "K", label: "K" },
  { value: "F", label: "°F" },
];

function getDefaultForm(unitSystem: "metric" | "imperial"): FormState {
  return {
    inputType: "altitude",
    model: "isa",
    inputValue: unitSystem === "imperial" ? String(1000 / 0.3048) : "1000",
    altitudeUnit: unitSystem === "imperial" ? "ft" : "m",
    pressureUnit: "hPa",
    temperatureUnit: unitSystem === "imperial" ? "F" : "C",
  };
}

function canonicalInput(form: FormState): number {
  if (form.canonicalInputValue !== undefined) return form.canonicalInputValue;
  if (!form.inputValue.trim()) return NaN;
  const value = Number(form.inputValue);

  if (form.inputType === "altitude") {
    if (form.altitudeUnit === "ft") return FttoM(value);
    if (form.altitudeUnit === "km") return KmtoM(value);
    if (form.altitudeUnit === "mi") return MitoM(value);
    return value;
  }

  if (form.inputType === "pressure") {
    if (form.pressureUnit === "hPa") return HpatoPa(value);
    if (form.pressureUnit === "atm") return AtmtoPa(value);
    if (form.pressureUnit === "bar") return BartoPa(value);
    return value;
  }

  if (form.temperatureUnit === "C") return CtoK(value);
  if (form.temperatureUnit === "F") return FtoK(value);
  return value;
}

function calculateResult(form: FormState): IsaResult {
  const value = canonicalInput(form);
  if (!Number.isFinite(value)) throw new Error("Enter a valid number.");
  if (form.inputType === "altitude") return calculateIsaFromAltitude(value, form.model);
  if (form.inputType === "pressure") return calculateIsaFromPressure(value, form.model);
  return calculateIsaFromTemperature(value, form.model);
}

export default function IsaCalculatorPage() {
  const units = useToolUnits();
  const { unitSystem } = useToolUnitPreference();
  const defaults = getDefaultForm(unitSystem);
  const [editedForm, setEditedForm] = useState<FormState | null>(null);
  const form = editedForm ?? defaults;

  const updateForm = (changes: Partial<FormState>) => {
    setEditedForm((current) => {
      const next = { ...(current ?? defaults), ...changes };
      // Edits discard the retained SI value. Unit changes supply it explicitly.
      if ("inputValue" in changes) next.canonicalInputValue = changes.canonicalInputValue;
      return next;
    });
  };

  const changeInputType = (inputType: InputType) => {
    let inputValue: string;
    switch (inputType) {
      case "altitude":
        inputValue = convertToolInput("1000", "m", form.altitudeUnit);
        break;
      case "pressure":
        inputValue = convertToolInput("101325", "Pa", form.pressureUnit);
        break;
      case "temperature":
        inputValue = convertToolInput("15", "C", form.temperatureUnit);
        break;
    }
    updateForm({ inputType, inputValue });
  };

  const { result, error }: { result: IsaResult | null; error: string | null } = (() => {
    try {
      return { result: calculateResult(form), error: null };
    } catch (caughtError) {
      return {
        result: null,
        error: caughtError instanceof Error ? caughtError.message : "The atmosphere calculation failed.",
      };
    }
  })();

  return (
    <ToolPage toolKey="isa-atmosphere">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="isa-model">Reference model</FieldLabel>
            <ToggleGroup
              aria-labelledby="isa-model"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[form.model]}
              onValueChange={(values) => values[0] && updateForm({ model: values[0] as AtmosphereModel })}
            >
              <ToggleGroupItem value="isa">ISA · 86 km</ToggleGroupItem>
              <ToggleGroupItem value="ussa1976">US 1976 · 1000 km</ToggleGroupItem>
            </ToggleGroup>
            <p className="text-muted-foreground text-sm">
              Altitude is measured above sea level. Both models use a fixed reference atmosphere.
            </p>
          </Field>
          <Field>
            <FieldLabel id="isa-input-property">Input property</FieldLabel>
            <ToggleGroup
              aria-labelledby="isa-input-property"
              className="grid w-full grid-cols-3"
              spacing={0}
              variant="outline"
              value={[form.inputType]}
              onValueChange={(values) => values[0] && changeInputType(values[0] as InputType)}
            >
              <ToggleGroupItem value="altitude">Altitude</ToggleGroupItem>
              <ToggleGroupItem value="pressure">Pressure</ToggleGroupItem>
              <ToggleGroupItem value="temperature">Temperature</ToggleGroupItem>
            </ToggleGroup>
          </Field>

          {form.inputType === "altitude" && (
            <ToolQuantityField
              id="isa-altitude"
              label="Geometric altitude"
              min={0}
              step="any"
              value={form.inputValue}
              unit={form.altitudeUnit}
              units={altitudeUnits}
              onChange={(event) => updateForm({ inputValue: event.target.value })}
              onUnitChange={(unit) =>
                updateForm({
                  inputValue: convertToolInput(form.inputValue, form.altitudeUnit, unit),
                  canonicalInputValue: canonicalInput(form),
                  altitudeUnit: unit as AltitudeUnit,
                })
              }
            />
          )}

          {form.inputType === "pressure" && (
            <ToolQuantityField
              id="isa-pressure"
              label="Pressure"
              min={0}
              step="any"
              value={form.inputValue}
              unit={form.pressureUnit}
              units={pressureUnits}
              onChange={(event) => updateForm({ inputValue: event.target.value })}
              onUnitChange={(unit) =>
                updateForm({
                  inputValue: convertToolInput(form.inputValue, form.pressureUnit, unit),
                  canonicalInputValue: canonicalInput(form),
                  pressureUnit: unit as PressureUnit,
                })
              }
            />
          )}

          {form.inputType === "temperature" && (
            <ToolQuantityField
              id="isa-temperature"
              label="Temperature"
              step="any"
              value={form.inputValue}
              unit={form.temperatureUnit}
              units={temperatureUnits}
              onChange={(event) => updateForm({ inputValue: event.target.value })}
              onUnitChange={(unit) =>
                updateForm({
                  inputValue: convertToolInput(form.inputValue, form.temperatureUnit, unit),
                  canonicalInputValue: canonicalInput(form),
                  temperatureUnit: unit as TemperatureUnit,
                })
              }
            />
          )}
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                icon={Ruler}
                label="Geometric altitude"
                value={units.format(result.altitude, "m", 1, form.altitudeUnit)}
                detail={result.layer}
              />
              <ToolMetric
                icon={Thermometer}
                label="Temperature"
                value={`${units.format(result.temperature, "K", 2)}`}
                detail={`${units.format(KtoC(result.temperature), "°C", 2, "°C")} · ${units.format(KtoF(result.temperature), "°F", 2, "°F")}`}
              />
              <ToolMetric
                icon={Wind}
                label="Pressure"
                value={
                  result.pressure < 1
                    ? `${result.pressure.toExponential(4)} Pa`
                    : units.format(result.pressure, "Pa", 2)
                }
                detail={`${PatoAtm(result.pressure).toExponential(3)} atm`}
              />
              <ToolMetric
                icon={Scale}
                label="Density"
                value={
                  result.density < 0.001
                    ? `${result.density.toExponential(4)} kg/m³`
                    : units.format(result.density, "kg/m³", 4)
                }
              />
              <ToolMetric
                label="Geopotential altitude"
                value={units.format(result.geopotentialAltitude, "m", 1, form.altitudeUnit)}
              />
              <ToolMetric label="Mean molar mass" value={`${result.molarMass.toFixed(4)} kg/kmol`} />
              <ToolMetric icon={Layers3} label="Atmospheric layer" value={result.layer ?? "Unknown"} />
            </ToolMetrics>
            {result.temperatureAltitudeSolutions && (
              <div className="text-muted-foreground mt-4 text-sm" role="status">
                <p>Temperature alone can be ambiguous. Results use the lowest matching altitude.</p>
                <p>
                  Matching geometric altitudes:{" "}
                  {result.temperatureAltitudeSolutions
                    .map((solution) =>
                      solution.maxAltitude - solution.minAltitude > 0.01
                        ? `${units.format(solution.minAltitude, "m", 1, form.altitudeUnit)}–${units.format(solution.maxAltitude, "m", 1, form.altitudeUnit)}`
                        : units.format(solution.minAltitude, "m", 1, form.altitudeUnit),
                    )
                    .join("; ")}
                  .
                </p>
              </div>
            )}
            {result.altitude > 86000 && (
              <p className="text-muted-foreground mt-4 text-sm">
                Above 86 km, air composition changes with altitude. Sound speed and viscosity are unavailable.
              </p>
            )}
          </>
        )}
      </ToolConsole>

      <ToolOutput>
        {result && (
          <ToolVisual
            title="Temperature profile"
            label={`${units.format(result.altitude / 1000, "km", 1)} · ${result.layer}`}
            description="Temperature changes with altitude. The marker shows your result."
          >
            <Visualization model={form.model} result={result} />
          </ToolVisual>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
