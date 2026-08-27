"use client";

import { Compass, Mountain, Plane, Wind } from "lucide-react";
import { useState } from "react";

import { calculateDensityAltitude, calculateWindCorrection } from "@packages/backend/tools/logic/e6b-flight-computer";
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
import { E6BVisualization } from "./visualization";

type SpeedUnit = "m/s" | "kt";
type AltitudeUnit = "m" | "ft";
type TemperatureUnit = "C" | "F";
const speedUnits = [
  { value: "m/s", label: "m/s" },
  { value: "kt", label: "kt" },
];
const altitudeUnits = [
  { value: "m", label: "m" },
  { value: "ft", label: "ft" },
];
const temperatureUnits = [
  { value: "C", label: "°C" },
  { value: "F", label: "°F" },
];
const formatInputValue = (value: number) =>
  Number.isInteger(value)
    ? value.toString()
    : new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 }).format(value).replace(/,/g, "");
const speedToKt = (value: number, unit: SpeedUnit) => (unit === "m/s" ? value / 0.514444444 : value);
const altitudeToFt = (value: number, unit: AltitudeUnit) => (unit === "m" ? value / 0.3048 : value);
const temperatureToC = (value: number, unit: TemperatureUnit) => (unit === "F" ? (value - 32) * (5 / 9) : value);

function calculateE6bState(values: {
  trueCourseDeg: string;
  trueAirspeed: string;
  trueAirspeedUnit: SpeedUnit;
  windDirectionFromDeg: string;
  windSpeed: string;
  windSpeedUnit: SpeedUnit;
  pressureAltitude: string;
  pressureAltitudeUnit: AltitudeUnit;
  outsideAirTemperature: string;
  outsideAirTemperatureUnit: TemperatureUnit;
}) {
  try {
    const parsed = {
      trueCourseDeg: Number.parseFloat(values.trueCourseDeg),
      trueAirspeedKt: speedToKt(Number.parseFloat(values.trueAirspeed), values.trueAirspeedUnit),
      windDirectionFromDeg: Number.parseFloat(values.windDirectionFromDeg),
      windSpeedKt: speedToKt(Number.parseFloat(values.windSpeed), values.windSpeedUnit),
      pressureAltitudeFt: altitudeToFt(Number.parseFloat(values.pressureAltitude), values.pressureAltitudeUnit),
      outsideAirTemperatureC: temperatureToC(
        Number.parseFloat(values.outsideAirTemperature),
        values.outsideAirTemperatureUnit,
      ),
    };
    if (Object.values(parsed).some(Number.isNaN))
      throw new Error("Please enter valid numbers for the wind and density altitude inputs.");
    return {
      wind: calculateWindCorrection({
        trueCourseDeg: parsed.trueCourseDeg,
        trueAirspeedKt: parsed.trueAirspeedKt,
        windDirectionFromDeg: parsed.windDirectionFromDeg,
        windSpeedKt: parsed.windSpeedKt,
      }),
      densityAltitude: calculateDensityAltitude({
        pressureAltitudeFt: parsed.pressureAltitudeFt,
        outsideAirTemperatureC: parsed.outsideAirTemperatureC,
      }),
      error: null,
    };
  } catch (caughtError) {
    return {
      wind: null,
      densityAltitude: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate E6B results.",
    };
  }
}

export default function E6BFlightComputerPage() {
  const { unitSystem, isResolved } = useToolUnitPreference();
  return <E6BWorkspace key={isResolved ? unitSystem : "unresolved"} unitSystem={isResolved ? unitSystem : "metric"} />;
}

function E6BWorkspace({ unitSystem }: { unitSystem: "metric" | "imperial" }) {
  const imperial = unitSystem === "imperial";
  const [trueCourseDeg, setTrueCourseDeg] = useState("90");
  const [trueAirspeed, setTrueAirspeed] = useState(imperial ? "120" : formatInputValue(120 * 0.514444444));
  const [trueAirspeedUnit, setTrueAirspeedUnit] = useState<SpeedUnit>(imperial ? "kt" : "m/s");
  const [windDirectionFromDeg, setWindDirectionFromDeg] = useState("180");
  const [windSpeed, setWindSpeed] = useState(imperial ? "20" : formatInputValue(20 * 0.514444444));
  const [windSpeedUnit, setWindSpeedUnit] = useState<SpeedUnit>(imperial ? "kt" : "m/s");
  const [pressureAltitude, setPressureAltitude] = useState(imperial ? "5000" : formatInputValue(5000 * 0.3048));
  const [pressureAltitudeUnit, setPressureAltitudeUnit] = useState<AltitudeUnit>(imperial ? "ft" : "m");
  const [outsideAirTemperature, setOutsideAirTemperature] = useState(imperial ? "68" : "20");
  const [outsideAirTemperatureUnit, setOutsideAirTemperatureUnit] = useState<TemperatureUnit>(imperial ? "F" : "C");
  const { wind, densityAltitude, error } = calculateE6bState({
    trueCourseDeg,
    trueAirspeed,
    trueAirspeedUnit,
    windDirectionFromDeg,
    windSpeed,
    windSpeedUnit,
    pressureAltitude,
    pressureAltitudeUnit,
    outsideAirTemperature,
    outsideAirTemperatureUnit,
  });

  return (
    <ToolPage toolKey="e6b-flight-computer">
      <ToolConsole>
        <div className="grid gap-6">
          <ControlSection title="Wind triangle">
            <FieldGroup>
              <ToolNumberField
                id="course"
                label="True course"
                unit="deg"
                value={trueCourseDeg}
                onChange={(event) => setTrueCourseDeg(event.target.value)}
              />
              <ToolQuantityField
                id="tas"
                label="True airspeed"
                value={trueAirspeed}
                onChange={(event) => setTrueAirspeed(event.target.value)}
                unit={trueAirspeedUnit}
                units={speedUnits}
                onUnitChange={(unit) => setTrueAirspeedUnit(unit as SpeedUnit)}
              />
              <ToolNumberField
                id="wind-from"
                label="Wind from"
                unit="deg"
                value={windDirectionFromDeg}
                onChange={(event) => setWindDirectionFromDeg(event.target.value)}
              />
              <ToolQuantityField
                id="wind-speed"
                label="Wind speed"
                value={windSpeed}
                onChange={(event) => setWindSpeed(event.target.value)}
                unit={windSpeedUnit}
                units={speedUnits}
                onUnitChange={(unit) => setWindSpeedUnit(unit as SpeedUnit)}
              />
            </FieldGroup>
          </ControlSection>
          <ControlSection title="Density altitude">
            <FieldGroup>
              <ToolQuantityField
                id="pressure-altitude"
                label="Pressure altitude"
                value={pressureAltitude}
                onChange={(event) => setPressureAltitude(event.target.value)}
                unit={pressureAltitudeUnit}
                units={altitudeUnits}
                onUnitChange={(unit) => setPressureAltitudeUnit(unit as AltitudeUnit)}
              />
              <ToolQuantityField
                id="oat"
                label="Outside air temperature"
                value={outsideAirTemperature}
                onChange={(event) => setOutsideAirTemperature(event.target.value)}
                unit={outsideAirTemperatureUnit}
                units={temperatureUnits}
                onUnitChange={(unit) => setOutsideAirTemperatureUnit(unit as TemperatureUnit)}
              />
            </FieldGroup>
          </ControlSection>
        </div>
        <ToolError message={error} />
        {wind && densityAltitude && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="True heading"
                value={`${wind.trueHeadingDeg.toFixed(1)}°`}
                detail={`WCA ${wind.windCorrectionAngleDeg.toFixed(1)}°`}
                icon={Compass}
              />
              <ToolMetric
                label="Groundspeed"
                value={`${wind.groundSpeedKt.toFixed(1)} kt`}
                detail={`TAS ${wind.trueAirspeedKt.toFixed(0)} kt`}
                icon={Plane}
              />
              <ToolMetric
                label="Wind components"
                value={`${wind.crosswindComponentKt.toFixed(1)} kt`}
                detail={`headwind ${wind.headwindComponentKt.toFixed(1)} kt`}
                icon={Wind}
              />
              <ToolMetric
                label="Density altitude"
                value={`${densityAltitude.densityAltitudeFt.toFixed(0)} ft`}
                detail={`ISA ${densityAltitude.isaDeviationC >= 0 ? "+" : ""}${densityAltitude.isaDeviationC.toFixed(1)}°C`}
                icon={Mountain}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>
      <ToolOutput aria-label="e6b-flight-computer result">
        {wind && densityAltitude ? (
          <ToolVisual
            title="Wind triangle and density altitude"
            label={`${wind.trueHeadingDeg.toFixed(1)}° heading`}
            description="The existing E6B visualization combines wind correction geometry with the atmospheric density-altitude comparison."
          >
            <E6BVisualization wind={wind} densityAltitude={densityAltitude} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the E6B visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}

function ControlSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-foreground mb-4 text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}
