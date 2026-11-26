"use client";

import { useToolUnits } from "../../components/use-tool-units";
import { ToolCanonicalNumberField, convertToolInput } from "../../components/tool-canonical-number-field";
import { Clock3, Gauge, Globe2, Orbit, Satellite } from "lucide-react";
import { useState } from "react";

import {
  calculateOrbitalProperties,
  ORBITAL_BODY_PRESETS,
  type OrbitalBodyPresetId,
} from "@packages/backend/tools/logic/circular-orbit";
import { KmtoM, MitoM, MStoKMS, MtoKm, MtoMi } from "@packages/backend/utils/conversions";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import { Separator } from "@packages/ui/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@packages/ui/components/ui/toggle-group";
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
import Visualization from "./visualization";

type AltitudeUnit = "km" | "mi";
type InputType = "altitude" | "distance";
type BodySelection = OrbitalBodyPresetId | "custom";

const bodyOptions = [
  ...ORBITAL_BODY_PRESETS.map((body) => ({ label: body.name, value: body.id })),
  { label: "Custom body", value: "custom" },
] as const;
const altitudeUnitOptions = [
  { value: "km", label: "km" },
  { value: "mi", label: "mi" },
];

function formatPeriod(totalSeconds: number) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "N/A";
  let seconds = totalSeconds;
  const days = Math.floor(seconds / 86400);
  seconds %= 86400;
  const hours = Math.floor(seconds / 3600);
  seconds %= 3600;
  const minutes = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${days > 0 ? `${days}d ` : ""}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatNumber(value: number, decimals = 1) {
  return value.toLocaleString(undefined, { maximumFractionDigits: decimals, minimumFractionDigits: decimals });
}

function calculateCircularOrbitState(values: {
  inputValue: string;
  altitudeUnit: AltitudeUnit;
  inputType: InputType;
  bodySelection: BodySelection;
  customRadiusKm: string;
  customMu: string;
}) {
  const selectedPreset = ORBITAL_BODY_PRESETS.find((body) => body.id === values.bodySelection);
  const selectedRadiusKm =
    values.bodySelection === "custom" ? Number.parseFloat(values.customRadiusKm) : selectedPreset?.radiusKm;
  const selectedBodyName = values.bodySelection === "custom" ? "Custom body" : (selectedPreset?.name ?? "Earth");
  const input = Number.parseFloat(values.inputValue);

  if (!Number.isFinite(input)) return { results: null, error: "Enter a valid orbit size.", selectedRadiusKm };
  if (input < 0) return { results: null, error: "Orbit size must be non-negative.", selectedRadiusKm };
  if (!selectedRadiusKm || selectedRadiusKm <= 0) {
    return { results: null, error: "The selected body needs a positive reference radius.", selectedRadiusKm };
  }

  const customBody =
    values.bodySelection === "custom"
      ? { radiusKm: selectedRadiusKm, gravitationalParameterM3S2: Number.parseFloat(values.customMu) }
      : undefined;
  if (
    customBody &&
    (!Number.isFinite(customBody.gravitationalParameterM3S2) || customBody.gravitationalParameterM3S2 <= 0)
  ) {
    return { results: null, error: "The custom gravitational parameter must be positive.", selectedRadiusKm };
  }

  try {
    const valueInKm = values.altitudeUnit === "mi" ? MtoKm(MitoM(input)) : input;
    const altitudeKm = values.inputType === "altitude" ? valueInKm : valueInKm - selectedRadiusKm;
    if (altitudeKm < 0) {
      return {
        results: null,
        error: `Distance from center cannot be smaller than ${selectedBodyName}'s radius (${formatNumber(values.altitudeUnit === "mi" ? MtoMi(KmtoM(selectedRadiusKm)) : selectedRadiusKm, 1)} ${values.altitudeUnit}).`,
        selectedRadiusKm,
      };
    }
    return {
      results: calculateOrbitalProperties(altitudeKm, {
        bodyId: values.bodySelection === "custom" ? undefined : values.bodySelection,
        customBody,
      }),
      error: null,
      selectedRadiusKm,
    };
  } catch (caughtError) {
    return {
      results: null,
      error: caughtError instanceof Error ? caughtError.message : "The orbit could not be calculated.",
      selectedRadiusKm,
    };
  }
}

export default function OrbitalCalculatorPage() {
  const displayUnits = useToolUnits();
  const [inputValue, setInputValue] = useState(() =>
    String(Number(displayUnits.value(400, "km", undefined).toPrecision(12))),
  );
  const [altitudeUnit, setAltitudeUnit] = useState<AltitudeUnit>(() => displayUnits.unit("km") as AltitudeUnit);
  const [inputType, setInputType] = useState<InputType>("altitude");
  const [bodySelection, setBodySelection] = useState<BodySelection>("earth");
  const [customRadiusKm, setCustomRadiusKm] = useState("6371");
  const [customMu, setCustomMu] = useState("3.986e14");

  const { results, error, selectedRadiusKm } = calculateCircularOrbitState({
    inputValue,
    altitudeUnit,
    inputType,
    bodySelection,
    customRadiusKm,
    customMu,
  });

  const handleInputTypeChange = (newType: InputType) => {
    if (newType === inputType) return;
    const currentValue = Number.parseFloat(inputValue);
    if (!Number.isFinite(currentValue) || !selectedRadiusKm) {
      setInputType(newType);
      return;
    }
    const valueInKm = altitudeUnit === "mi" ? MtoKm(MitoM(currentValue)) : currentValue;
    const convertedValue =
      newType === "distance" && inputType === "altitude"
        ? valueInKm + selectedRadiusKm
        : Math.max(0, valueInKm - selectedRadiusKm);
    setInputType(newType);
    setInputValue((altitudeUnit === "mi" ? MtoMi(KmtoM(convertedValue)) : convertedValue).toFixed(1));
  };

  return (
    <ToolPage toolKey="circular-orbit">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="orbit-size-mode">Orbit size</FieldLabel>
            <ToggleGroup
              aria-labelledby="orbit-size-mode"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[inputType]}
              onValueChange={(values) => values[0] && handleInputTypeChange(values[0] as InputType)}
            >
              <ToggleGroupItem value="altitude">Altitude above surface</ToggleGroupItem>
              <ToggleGroupItem value="distance">Distance from center</ToggleGroupItem>
            </ToggleGroup>
          </Field>

          <Field>
            <FieldLabel htmlFor="central-body">Central body</FieldLabel>
            <Select
              items={bodyOptions}
              value={bodySelection}
              onValueChange={(value) => setBodySelection(value as BodySelection)}
            >
              <SelectTrigger id="central-body" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {bodyOptions.map((body) => (
                    <SelectItem key={body.value} value={body.value}>
                      {body.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          {bodySelection === "custom" && (
            <>
              <ToolCanonicalNumberField
                id="custom-radius"
                label="Body radius"
                canonicalUnit="km"
                value={customRadiusKm}
                onValueChange={setCustomRadiusKm}
              />
              <ToolNumberField
                id="custom-mu"
                label="Gravitational parameter"
                unit="m³/s²"
                value={customMu}
                onChange={(event) => setCustomMu(event.target.value)}
              />
            </>
          )}

          <ToolQuantityField
            id="input-value"
            label={inputType === "altitude" ? "Altitude above surface" : "Distance from center"}
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            unit={altitudeUnit}
            units={altitudeUnitOptions}
            onUnitChange={(unit) => {
              if (!unit) return;
              setInputValue((current) => convertToolInput(current, altitudeUnit, unit));
              setAltitudeUnit(unit as AltitudeUnit);
            }}
          />
        </FieldGroup>

        <ToolError message={error} />

        {results && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Orbital velocity"
                value={`${displayUnits.format(MStoKMS(results.velocityMs), "km/s", 3)}`}
                icon={Gauge}
              />
              <ToolMetric label="Orbital period" value={formatPeriod(results.periodS)} icon={Clock3} />
              <ToolMetric
                label="Orbit size"
                value={`${displayUnits.format(results.altitudeKm, "km", 1, altitudeUnit)}`}
                detail={`${displayUnits.format(results.orbitalRadiusKm, "km", 1, altitudeUnit)} radius`}
                icon={Satellite}
              />
              <ToolMetric
                label="Escape velocity"
                value={`${displayUnits.format(MStoKMS(results.escapeVelocityMs), "km/s", 3)}`}
                detail={`${results.meanMotionRevPerDay.toFixed(3)} rev/day`}
                icon={Orbit}
              />
              <ToolMetric
                label="Central body"
                value={results.body.name}
                detail={`R ${displayUnits.format(results.body.radiusKm, "km", 1, altitudeUnit)}`}
                icon={Globe2}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="circular-orbit result">
        {results ? (
          <ToolVisual
            title="Circular orbit geometry"
            label={`${displayUnits.format(results.altitudeKm, "km", 0, altitudeUnit)} altitude`}
            description="Orbital speed and period follow from the selected body's gravity and the orbit radius."
          >
            <Visualization orbitalResult={results} altitudeUnit={altitudeUnit} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the circular orbit.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
