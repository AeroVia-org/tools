"use client";

import { Layers3, Ruler, Scale, Thermometer, Wind } from "lucide-react";
import { useState } from "react";

import {
  calculateIsaFromAltitude,
  calculateIsaFromPressure,
  calculateIsaFromTemperature,
  type IsaResult,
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
  MtoFt,
  PatoAtm,
  PatoHpa,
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
  inputValue: string;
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
    inputValue: unitSystem === "imperial" ? "3281" : "1000",
    altitudeUnit: unitSystem === "imperial" ? "ft" : "m",
    pressureUnit: "hPa",
    temperatureUnit: unitSystem === "imperial" ? "F" : "C",
  };
}

function calculateResult(form: FormState): IsaResult {
  const value = Number.parseFloat(form.inputValue);

  if (!Number.isFinite(value)) {
    throw new Error("Enter a valid number.");
  }

  if (form.inputType === "altitude") {
    const altitude =
      form.altitudeUnit === "ft"
        ? FttoM(value)
        : form.altitudeUnit === "km"
          ? KmtoM(value)
          : form.altitudeUnit === "mi"
            ? MitoM(value)
            : value;
    return calculateIsaFromAltitude(altitude);
  }

  if (form.inputType === "pressure") {
    const pressure =
      form.pressureUnit === "hPa"
        ? HpatoPa(value)
        : form.pressureUnit === "atm"
          ? AtmtoPa(value)
          : form.pressureUnit === "bar"
            ? BartoPa(value)
            : value;
    return calculateIsaFromPressure(pressure);
  }

  const temperature = form.temperatureUnit === "C" ? CtoK(value) : form.temperatureUnit === "F" ? FtoK(value) : value;
  return calculateIsaFromTemperature(temperature);
}

export default function IsaCalculatorPage() {
  const { unitSystem } = useToolUnitPreference();
  const defaults = getDefaultForm(unitSystem);
  const [editedForm, setEditedForm] = useState<FormState | null>(null);
  const form = editedForm ?? defaults;

  const updateForm = (changes: Partial<FormState>) => {
    setEditedForm((current) => ({ ...(current ?? defaults), ...changes }));
  };

  const changeInputType = (inputType: InputType) => {
    const inputValue =
      inputType === "altitude"
        ? unitSystem === "imperial"
          ? "3281"
          : "1000"
        : inputType === "pressure"
          ? "1013.25"
          : unitSystem === "imperial"
            ? "59"
            : "15";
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
              label="Altitude"
              min={0}
              step="any"
              value={form.inputValue}
              unit={form.altitudeUnit}
              units={altitudeUnits}
              onChange={(event) => updateForm({ inputValue: event.target.value })}
              onUnitChange={(unit) => updateForm({ altitudeUnit: unit as AltitudeUnit })}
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
              onUnitChange={(unit) => updateForm({ pressureUnit: unit as PressureUnit })}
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
              onUnitChange={(unit) => updateForm({ temperatureUnit: unit as TemperatureUnit })}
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
                label="Altitude"
                value={`${result.altitude.toLocaleString(undefined, { maximumFractionDigits: 1 })} m`}
                detail={`${MtoFt(result.altitude).toLocaleString(undefined, { maximumFractionDigits: 0 })} ft`}
              />
              <ToolMetric
                icon={Thermometer}
                label="Temperature"
                value={`${result.temperature.toFixed(2)} K`}
                detail={`${KtoC(result.temperature).toFixed(2)} °C · ${KtoF(result.temperature).toFixed(2)} °F`}
              />
              <ToolMetric
                icon={Wind}
                label="Pressure"
                value={`${PatoHpa(result.pressure).toFixed(2)} hPa`}
                detail={`${result.pressure.toFixed(0)} Pa · ${PatoAtm(result.pressure).toFixed(4)} atm`}
              />
              <ToolMetric icon={Scale} label="Density" value={`${result.density.toFixed(4)} kg/m³`} />
              <ToolMetric icon={Layers3} label="Atmospheric layer" value={result.layer ?? "Unknown"} />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput>
        {result && (
          <ToolVisual
            title="ISA temperature profile"
            label={`${(result.altitude / 1000).toFixed(1)} km · ${result.layer}`}
            description="The standard temperature curve and the selected atmospheric state."
          >
            <Visualization maxAltitude={100000} height={600} />
          </ToolVisual>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
