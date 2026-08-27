"use client";

import { Gauge, Plane, Thermometer, Volume2 } from "lucide-react";
import { useState } from "react";

import { calculateAirspeed, calculateMachNumber } from "@packages/backend/tools/logic/mach-number";
import { MStoKMH } from "@packages/backend/utils/conversions";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import { Separator } from "@packages/ui/components/ui/separator";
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

type CalculationMode = "calculateMach" | "calculateAirspeed";
type AltitudeUnit = "m" | "ft" | "km";
type VelocityUnit = "m/s" | "km/h" | "ft/s" | "knot";

const velocityUnitOptions = [
  { value: "m/s", label: "m/s" },
  { value: "km/h", label: "km/h" },
  { value: "ft/s", label: "ft/s" },
  { value: "knot", label: "knots" },
];

const altitudeUnitOptions = [
  { value: "m", label: "m" },
  { value: "ft", label: "ft" },
  { value: "km", label: "km" },
];

const formatNumber = (num: number, decimals = 2) =>
  num.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

const altitudeToMeters = (altitude: number, unit: AltitudeUnit) => {
  if (unit === "ft") return altitude / 3.28084;
  if (unit === "km") return altitude * 1000;
  return altitude;
};

const velocityToMs = (velocity: number, unit: VelocityUnit) => {
  if (unit === "km/h") return velocity / 3.6;
  if (unit === "ft/s") return velocity / 3.28084;
  if (unit === "knot") return velocity * 0.51444;
  return velocity;
};

function calculateMachState({
  airspeed,
  altitude,
  machNumber,
  altitudeUnit,
  velocityUnit,
  calculationMode,
}: {
  airspeed: string;
  altitude: string;
  machNumber: string;
  altitudeUnit: AltitudeUnit;
  velocityUnit: VelocityUnit;
  calculationMode: CalculationMode;
}) {
  try {
    if (!altitude) throw new Error("Enter a valid altitude.");
    const altitudeM = altitudeToMeters(Number.parseFloat(altitude), altitudeUnit);

    if (calculationMode === "calculateMach") {
      if (!airspeed) throw new Error("Enter a valid airspeed.");
      return {
        result: calculateMachNumber(velocityToMs(Number.parseFloat(airspeed), velocityUnit), altitudeM),
        error: null,
      };
    }

    if (!machNumber) throw new Error("Enter a valid Mach number.");
    return { result: calculateAirspeed(Number.parseFloat(machNumber), altitudeM), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate the Mach state.",
    };
  }
}

export default function MachCalculatorPage() {
  const [airspeed, setAirspeed] = useState("600");
  const [altitude, setAltitude] = useState("10000");
  const [machNumber, setMachNumber] = useState("0.85");
  const [altitudeUnit, setAltitudeUnit] = useState<AltitudeUnit>("m");
  const [velocityUnit, setVelocityUnit] = useState<VelocityUnit>("m/s");
  const [calculationMode, setCalculationMode] = useState<CalculationMode>("calculateMach");

  const { result, error } = calculateMachState({
    airspeed,
    altitude,
    machNumber,
    altitudeUnit,
    velocityUnit,
    calculationMode,
  });

  return (
    <ToolPage toolKey="mach-number">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="mach-calculation-mode">Calculate</FieldLabel>
            <ToggleGroup
              aria-labelledby="mach-calculation-mode"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[calculationMode]}
              onValueChange={(values) => values[0] && setCalculationMode(values[0] as CalculationMode)}
            >
              <ToggleGroupItem value="calculateMach">Mach number</ToggleGroupItem>
              <ToggleGroupItem value="calculateAirspeed">Airspeed</ToggleGroupItem>
            </ToggleGroup>
          </Field>

          {calculationMode === "calculateMach" ? (
            <ToolQuantityField
              id="mach-airspeed"
              label="True airspeed"
              value={airspeed}
              onChange={(event) => setAirspeed(event.target.value)}
              unit={velocityUnit}
              units={velocityUnitOptions}
              onUnitChange={(unit) => setVelocityUnit(unit as VelocityUnit)}
            />
          ) : (
            <ToolNumberField
              id="mach-number"
              label="Mach number"
              value={machNumber}
              onChange={(event) => setMachNumber(event.target.value)}
            />
          )}

          <ToolQuantityField
            id="mach-altitude"
            label="Altitude"
            value={altitude}
            min="0"
            max={altitudeUnit === "km" ? "86" : altitudeUnit === "ft" ? "282152" : "86000"}
            onChange={(event) => setAltitude(event.target.value)}
            unit={altitudeUnit}
            units={altitudeUnitOptions}
            onUnitChange={(unit) => setAltitudeUnit(unit as AltitudeUnit)}
          />
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Mach number"
                value={formatNumber(result.machNumber, 3)}
                detail={`${result.regimeDescription} flight regime`}
                icon={Gauge}
              />
              <ToolMetric
                label="True airspeed"
                value={`${formatNumber(result.airspeed)} m/s`}
                detail={`${formatNumber(MStoKMH(result.airspeed))} km/h ≈ ${formatNumber(result.airspeed * 1.94384, 1)} knots`}
                icon={Plane}
              />
              <ToolMetric
                label="Local speed of sound"
                value={`${formatNumber(result.speedOfSound)} m/s`}
                detail={`${formatNumber(MStoKMH(result.speedOfSound))} km/h`}
                icon={Volume2}
              />
              <ToolMetric
                label="Air temperature"
                value={`${formatNumber(result.temperatureC, 1)} °C`}
                detail={`${formatNumber(result.temperatureF, 1)} °F / ${formatNumber(result.temperature, 1)} K`}
                icon={Thermometer}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="mach-number result">
        {result ? (
          <ToolVisual
            title="Mach wave geometry"
            label={`M ${formatNumber(result.machNumber, 2)} · ${result.regimeDescription}`}
            description="Mach compares aircraft speed with the local speed of sound; supersonic disturbances form a trailing cone."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the Mach wave geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
