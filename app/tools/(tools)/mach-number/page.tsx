"use client";

import { convertToolInput } from "../../components/tool-canonical-number-field";

import { useToolUnits } from "../../components/use-tool-units";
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
  const displayUnits = useToolUnits();
  const [airspeed, setAirspeed] = useState(() =>
    String(Number(displayUnits.value(600, "m/s", undefined).toPrecision(12))),
  );
  const [altitude, setAltitude] = useState(() =>
    String(Number(displayUnits.value(10000, "m", undefined).toPrecision(12))),
  );
  const [machNumber, setMachNumber] = useState("0.85");
  const [altitudeUnit, setAltitudeUnit] = useState<AltitudeUnit>(() => displayUnits.unit("m") as AltitudeUnit);
  const [velocityUnit, setVelocityUnit] = useState<VelocityUnit>(() => displayUnits.unit("m/s") as VelocityUnit);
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
              onUnitChange={(unit) => {
                if (!unit) return;
                setAirspeed((current) => convertToolInput(current, velocityUnit, unit));
                setVelocityUnit(unit as VelocityUnit);
              }}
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
            onUnitChange={(unit) => {
              if (!unit) return;
              setAltitude((current) => convertToolInput(current, altitudeUnit, unit));
              setAltitudeUnit(unit as AltitudeUnit);
            }}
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
                value={`${displayUnits.format(result.airspeed, "m/s", 2, velocityUnit)}`}
                detail={`${displayUnits.format(MStoKMH(result.airspeed), "km/h", 2)} ≈ ${formatNumber(result.airspeed * 1.94384, 1)} knots`}
                icon={Plane}
              />
              <ToolMetric
                label="Local speed of sound"
                value={`${displayUnits.format(result.speedOfSound, "m/s", 2, velocityUnit)}`}
                detail={`${displayUnits.format(MStoKMH(result.speedOfSound), "km/h", 2)}`}
                icon={Volume2}
              />
              <ToolMetric
                label="Air temperature"
                value={`${displayUnits.format(result.temperatureC, "°C", 1)}`}
                detail={`${formatNumber(result.temperature, 1)} K`}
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
            <Visualization result={result} velocityUnit={velocityUnit} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the Mach wave geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
