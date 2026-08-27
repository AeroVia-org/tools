"use client";

import { useState } from "react";
import { Clock, Fuel, Satellite } from "lucide-react";

import { calculateHohmannTransfer, type HohmannResult } from "@packages/backend/tools/logic/hohmann-transfer";
import { KmtoM, MitoM, MStoKMS, MtoKm, MtoMi } from "@packages/backend/utils/conversions";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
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
import Visualization from "./visualization";

type AltitudeUnit = "km" | "mi";
type InputType = "altitude" | "distance";

const EARTH_RADIUS_KM = 6371;
const altitudeUnits = [
  { value: "km", label: "km" },
  { value: "mi", label: "mi" },
];

function formatPeriod(totalSeconds: number) {
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.round(totalSeconds % 60);
  const time = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  return days > 0 ? `${days}d ${time}` : time;
}

function toAltitudeKm(value: string, unit: AltitudeUnit, inputType: InputType) {
  const parsed = Number.parseFloat(value);
  const valueKm = unit === "mi" ? MtoKm(MitoM(parsed)) : parsed;
  return inputType === "altitude" ? valueKm : valueKm - EARTH_RADIUS_KM;
}

function getResult({
  initialValue,
  finalValue,
  initialUnit,
  finalUnit,
  inputType,
}: {
  initialValue: string;
  finalValue: string;
  initialUnit: AltitudeUnit;
  finalUnit: AltitudeUnit;
  inputType: InputType;
}): { result: HohmannResult | null; error: string | null } {
  try {
    const initialAltitudeKm = toAltitudeKm(initialValue, initialUnit, inputType);
    const finalAltitudeKm = toAltitudeKm(finalValue, finalUnit, inputType);
    return { result: calculateHohmannTransfer(initialAltitudeKm, finalAltitudeKm), error: null };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate the transfer.",
    };
  }
}

export default function HohmannTransferPage() {
  const [initialValue, setInitialValue] = useState("400");
  const [finalValue, setFinalValue] = useState("35786");
  const [initialUnit, setInitialUnit] = useState<AltitudeUnit>("km");
  const [finalUnit, setFinalUnit] = useState<AltitudeUnit>("km");
  const [inputType, setInputType] = useState<InputType>("altitude");
  const { result, error } = getResult({ initialValue, finalValue, initialUnit, finalUnit, inputType });

  const changeInputType = (nextType: InputType) => {
    if (nextType === inputType) return;

    const convert = (value: string, unit: AltitudeUnit) => {
      const parsed = Number.parseFloat(value);
      if (Number.isNaN(parsed)) return value;
      const valueKm = unit === "mi" ? MtoKm(MitoM(parsed)) : parsed;
      const convertedKm = nextType === "distance" ? valueKm + EARTH_RADIUS_KM : Math.max(0, valueKm - EARTH_RADIUS_KM);
      return unit === "mi" ? MtoMi(KmtoM(convertedKm)).toFixed(1) : convertedKm.toFixed(1);
    };

    setInitialValue(convert(initialValue, initialUnit));
    setFinalValue(convert(finalValue, finalUnit));
    setInputType(nextType);
  };

  return (
    <ToolPage toolKey="hohmann-transfer">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="hohmann-input-type">Input type</FieldLabel>
            <ToggleGroup
              variant="outline"
              spacing={0}
              value={[inputType]}
              onValueChange={(values) => values[0] && changeInputType(values[0] as InputType)}
              aria-labelledby="hohmann-input-type"
              className="w-full"
            >
              <ToggleGroupItem value="altitude" className="flex-1">
                Altitude
              </ToggleGroupItem>
              <ToggleGroupItem value="distance" className="flex-1">
                Distance from center
              </ToggleGroupItem>
            </ToggleGroup>
            {inputType === "distance" && (
              <FieldDescription>
                Measured from Earth&apos;s center; the average Earth radius is {EARTH_RADIUS_KM.toLocaleString()} km.
              </FieldDescription>
            )}
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <ToolQuantityField
              id="initial-orbit"
              label={inputType === "altitude" ? "Initial altitude" : "Initial distance"}
              value={initialValue}
              onChange={(event) => setInitialValue(event.target.value)}
              unit={initialUnit}
              onUnitChange={(unit) => setInitialUnit(unit as AltitudeUnit)}
              units={altitudeUnits}
            />
            <ToolQuantityField
              id="final-orbit"
              label={inputType === "altitude" ? "Final altitude" : "Final distance"}
              value={finalValue}
              onChange={(event) => setFinalValue(event.target.value)}
              unit={finalUnit}
              onUnitChange={(unit) => setFinalUnit(unit as AltitudeUnit)}
              units={altitudeUnits}
            />
          </div>
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Total delta-v"
                value={`${MStoKMS(result.totalDeltaVMs).toFixed(3)} km/s`}
                detail={`${result.totalDeltaVMs.toFixed(0)} m/s`}
                icon={Fuel}
              />
              <ToolMetric label="First burn" value={`${MStoKMS(result.deltaV1Ms).toFixed(3)} km/s`} icon={Satellite} />
              <ToolMetric label="Second burn" value={`${MStoKMS(result.deltaV2Ms).toFixed(3)} km/s`} icon={Satellite} />
              <ToolMetric label="Transfer time" value={formatPeriod(result.transferTimeS)} icon={Clock} />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="hohmann-transfer result">
        {result && (
          <ToolVisual
            title="Transfer orbit geometry"
            label={`${result.initialAltitudeKm.toLocaleString()} → ${result.finalAltitudeKm.toLocaleString()} km`}
            description="Two impulsive burns connect the circular orbits through half of an ellipse."
          >
            <Visualization result={result} />
          </ToolVisual>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
