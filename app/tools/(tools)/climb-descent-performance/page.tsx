"use client";

import { convertToolInput } from "../../components/tool-canonical-number-field";

import { useToolUnits } from "../../components/use-tool-units";

import { Gauge, PlaneTakeoff, Route, Timer, TrendingDown } from "lucide-react";
import { useState } from "react";

import {
  calculateClimbPerformance,
  calculateGlidePerformance,
  calculateTimeToClimb,
} from "@packages/backend/tools/logic/climb-descent-performance";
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
import { ClimbDescentVisualization } from "./visualization";

type ForceUnit = "N" | "lbf";
type SpeedUnit = "m/s" | "kt";
type DistanceUnit = "m" | "ft";
type ClimbRateUnit = "m/s" | "ft/min";

const forceUnits = [
  { value: "N", label: "N" },
  { value: "lbf", label: "lbf" },
];
const speedUnits = [
  { value: "m/s", label: "m/s" },
  { value: "kt", label: "kt" },
];
const distanceUnits = [
  { value: "m", label: "m" },
  { value: "ft", label: "ft" },
];
const climbRateUnits = [
  { value: "m/s", label: "m/s" },
  { value: "ft/min", label: "ft/min" },
];

const formatInputValue = (value: number) => String(Number(value.toPrecision(12)));
const forceToN = (value: number, unit: ForceUnit) => (unit === "lbf" ? value * 4.4482216152605 : value);
const speedToMps = (value: number, unit: SpeedUnit) => (unit === "kt" ? value * 0.514444444 : value);
const distanceToM = (value: number, unit: DistanceUnit) => (unit === "ft" ? value * 0.3048 : value);
const climbRateToMps = (value: number, unit: ClimbRateUnit) => (unit === "ft/min" ? value * 0.00508 : value);

function calculateClimbDescentState(values: {
  thrust: string;
  thrustUnit: ForceUnit;
  drag: string;
  dragUnit: ForceUnit;
  trueAirspeed: string;
  trueAirspeedUnit: SpeedUnit;
  weight: string;
  weightUnit: ForceUnit;
  glideAltitude: string;
  glideAltitudeUnit: DistanceUnit;
  liftToDragRatio: string;
  glideSpeed: string;
  glideSpeedUnit: SpeedUnit;
  altitudeGain: string;
  altitudeGainUnit: DistanceUnit;
  steadyClimbRate: string;
  steadyClimbRateUnit: ClimbRateUnit;
}) {
  try {
    const parsed = {
      thrustN: forceToN(Number.parseFloat(values.thrust), values.thrustUnit),
      dragN: forceToN(Number.parseFloat(values.drag), values.dragUnit),
      trueAirspeedMps: speedToMps(Number.parseFloat(values.trueAirspeed), values.trueAirspeedUnit),
      weightN: forceToN(Number.parseFloat(values.weight), values.weightUnit),
      glideAltitudeM: distanceToM(Number.parseFloat(values.glideAltitude), values.glideAltitudeUnit),
      liftToDragRatio: Number.parseFloat(values.liftToDragRatio),
      glideSpeedMps: speedToMps(Number.parseFloat(values.glideSpeed), values.glideSpeedUnit),
      altitudeGainM: distanceToM(Number.parseFloat(values.altitudeGain), values.altitudeGainUnit),
      steadyClimbRateMps: climbRateToMps(Number.parseFloat(values.steadyClimbRate), values.steadyClimbRateUnit),
    };
    if (Object.values(parsed).some(Number.isNaN))
      throw new Error("Please enter valid numbers for the climb, glide, and time inputs.");
    return {
      climb: calculateClimbPerformance({
        thrustN: parsed.thrustN,
        dragN: parsed.dragN,
        trueAirspeedMps: parsed.trueAirspeedMps,
        weightN: parsed.weightN,
      }),
      glide: calculateGlidePerformance({
        altitudeM: parsed.glideAltitudeM,
        liftToDragRatio: parsed.liftToDragRatio,
        glideSpeedMps: parsed.glideSpeedMps,
      }),
      timeToClimb: calculateTimeToClimb({
        altitudeGainM: parsed.altitudeGainM,
        rateOfClimbMps: parsed.steadyClimbRateMps,
      }),
      error: null,
    };
  } catch (caughtError) {
    return {
      climb: null,
      glide: null,
      timeToClimb: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate climb and descent performance.",
    };
  }
}

export default function ClimbDescentPerformancePage() {
  const { unitSystem } = useToolUnitPreference();
  return <ClimbDescentWorkspace unitSystem={unitSystem} />;
}

function ClimbDescentWorkspace({ unitSystem }: { unitSystem: "metric" | "imperial" }) {
  const units = useToolUnits();
  const imperial = unitSystem === "imperial";
  const [thrust, setThrust] = useState(imperial ? formatInputValue(12000 / 4.4482216152605) : "12000");
  const [thrustUnit, setThrustUnit] = useState<ForceUnit>(imperial ? "lbf" : "N");
  const [drag, setDrag] = useState(imperial ? formatInputValue(8000 / 4.4482216152605) : "8000");
  const [dragUnit, setDragUnit] = useState<ForceUnit>(imperial ? "lbf" : "N");
  const [trueAirspeed, setTrueAirspeed] = useState(imperial ? formatInputValue(70 / 0.514444444) : "70");
  const [trueAirspeedUnit, setTrueAirspeedUnit] = useState<SpeedUnit>(imperial ? "kt" : "m/s");
  const [weight, setWeight] = useState(imperial ? formatInputValue(30000 / 4.4482216152605) : "30000");
  const [weightUnit, setWeightUnit] = useState<ForceUnit>(imperial ? "lbf" : "N");
  const [glideAltitude, setGlideAltitude] = useState(imperial ? formatInputValue(1000 / 0.3048) : "1000");
  const [glideAltitudeUnit, setGlideAltitudeUnit] = useState<DistanceUnit>(imperial ? "ft" : "m");
  const [liftToDragRatio, setLiftToDragRatio] = useState("10");
  const [glideSpeed, setGlideSpeed] = useState(imperial ? formatInputValue(40 / 0.514444444) : "40");
  const [glideSpeedUnit, setGlideSpeedUnit] = useState<SpeedUnit>(imperial ? "kt" : "m/s");
  const [altitudeGain, setAltitudeGain] = useState(imperial ? formatInputValue(3000 / 0.3048) : "3000");
  const [altitudeGainUnit, setAltitudeGainUnit] = useState<DistanceUnit>(imperial ? "ft" : "m");
  const [steadyClimbRate, setSteadyClimbRate] = useState(imperial ? formatInputValue(5 / 0.00508) : "5");
  const [steadyClimbRateUnit, setSteadyClimbRateUnit] = useState<ClimbRateUnit>(imperial ? "ft/min" : "m/s");

  const { climb, glide, timeToClimb, error } = calculateClimbDescentState({
    thrust,
    thrustUnit,
    drag,
    dragUnit,
    trueAirspeed,
    trueAirspeedUnit,
    weight,
    weightUnit,
    glideAltitude,
    glideAltitudeUnit,
    liftToDragRatio,
    glideSpeed,
    glideSpeedUnit,
    altitudeGain,
    altitudeGainUnit,
    steadyClimbRate,
    steadyClimbRateUnit,
  });

  return (
    <ToolPage toolKey="climb-descent-performance">
      <ToolConsole>
        <div className="grid gap-6">
          <ControlSection title="Climb segment">
            <FieldGroup>
              <ToolQuantityField
                id="thrust"
                label="Thrust"
                value={thrust}
                onChange={(event) => setThrust(event.target.value)}
                unit={thrustUnit}
                units={forceUnits}
                onUnitChange={(unit) => {
                  setThrust(convertToolInput(thrust, thrustUnit, unit));
                  setThrustUnit(unit as ForceUnit);
                }}
              />
              <ToolQuantityField
                id="drag"
                label="Drag"
                value={drag}
                onChange={(event) => setDrag(event.target.value)}
                unit={dragUnit}
                units={forceUnits}
                onUnitChange={(unit) => {
                  setDrag(convertToolInput(drag, dragUnit, unit));
                  setDragUnit(unit as ForceUnit);
                }}
              />
              <ToolQuantityField
                id="airspeed"
                label="True airspeed"
                value={trueAirspeed}
                onChange={(event) => setTrueAirspeed(event.target.value)}
                unit={trueAirspeedUnit}
                units={speedUnits}
                onUnitChange={(unit) => {
                  setTrueAirspeed(convertToolInput(trueAirspeed, trueAirspeedUnit, unit));
                  setTrueAirspeedUnit(unit as SpeedUnit);
                }}
              />
              <ToolQuantityField
                id="weight"
                label="Weight"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                unit={weightUnit}
                units={forceUnits}
                onUnitChange={(unit) => {
                  setWeight(convertToolInput(weight, weightUnit, unit));
                  setWeightUnit(unit as ForceUnit);
                }}
              />
            </FieldGroup>
          </ControlSection>
          <ControlSection title="Glide segment">
            <FieldGroup>
              <ToolQuantityField
                id="glide-altitude"
                label="Altitude"
                value={glideAltitude}
                onChange={(event) => setGlideAltitude(event.target.value)}
                unit={glideAltitudeUnit}
                units={distanceUnits}
                onUnitChange={(unit) => {
                  setGlideAltitude(convertToolInput(glideAltitude, glideAltitudeUnit, unit));
                  setGlideAltitudeUnit(unit as DistanceUnit);
                }}
              />
              <ToolNumberField
                id="lift-drag"
                label="Lift-to-drag ratio"
                value={liftToDragRatio}
                onChange={(event) => setLiftToDragRatio(event.target.value)}
              />
              <ToolQuantityField
                id="glide-speed"
                label="Glide speed"
                value={glideSpeed}
                onChange={(event) => setGlideSpeed(event.target.value)}
                unit={glideSpeedUnit}
                units={speedUnits}
                onUnitChange={(unit) => {
                  setGlideSpeed(convertToolInput(glideSpeed, glideSpeedUnit, unit));
                  setGlideSpeedUnit(unit as SpeedUnit);
                }}
              />
            </FieldGroup>
          </ControlSection>
          <ControlSection title="Time to climb">
            <FieldGroup>
              <ToolQuantityField
                id="altitude-gain"
                label="Altitude gain"
                value={altitudeGain}
                onChange={(event) => setAltitudeGain(event.target.value)}
                unit={altitudeGainUnit}
                units={distanceUnits}
                onUnitChange={(unit) => {
                  setAltitudeGain(convertToolInput(altitudeGain, altitudeGainUnit, unit));
                  setAltitudeGainUnit(unit as DistanceUnit);
                }}
              />
              <ToolQuantityField
                id="steady-roc"
                label="Steady rate of climb"
                value={steadyClimbRate}
                onChange={(event) => setSteadyClimbRate(event.target.value)}
                unit={steadyClimbRateUnit}
                units={climbRateUnits}
                onUnitChange={(unit) => {
                  setSteadyClimbRate(convertToolInput(steadyClimbRate, steadyClimbRateUnit, unit));
                  setSteadyClimbRateUnit(unit as ClimbRateUnit);
                }}
              />
            </FieldGroup>
          </ControlSection>
        </div>

        <ToolError message={error} />
        {climb && glide && timeToClimb && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Rate of climb"
                value={`${units.format(climb.rateOfClimbMps, "m/s", 2)}`}
                detail={`${climb.rateOfClimbFpm.toFixed(0)} ft/min`}
                icon={PlaneTakeoff}
              />
              <ToolMetric
                label="Climb angle"
                value={`${climb.climbAngleDeg.toFixed(2)} deg`}
                detail={`${units.format(climb.excessThrustN, "N", 0)} excess thrust`}
                icon={Gauge}
              />
              <ToolMetric
                label="Glide distance"
                value={`${units.format(glide.glideDistanceKm, "km", 2)}`}
                detail={`${glide.glideAngleDeg.toFixed(2)} deg glide angle`}
                icon={Route}
              />
              <ToolMetric
                label="Sink rate"
                value={glide.sinkRateMps === null ? "N/A" : `${units.format(glide.sinkRateMps, "m/s", 2)}`}
                detail={
                  glide.sinkRateFpm === null ? "Glide speed not supplied" : `${glide.sinkRateFpm.toFixed(0)} ft/min`
                }
                icon={TrendingDown}
              />
              <ToolMetric
                label="Time to climb"
                value={`${timeToClimb.timeMinutes.toFixed(2)} min`}
                detail={`${timeToClimb.timeSeconds.toFixed(0)} seconds`}
                icon={Timer}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="climb-descent-performance result">
        {climb && glide && timeToClimb ? (
          <ToolVisual
            title="Climb and glide performance"
            label={`${units.format(climb.rateOfClimbMps, "m/s", 2)} ROC`}
            description="Flight-path geometry and rate sensitivity preserve the existing interactive performance charts."
          >
            <ClimbDescentVisualization climb={climb} glide={glide} timeToClimb={timeToClimb} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the performance charts.</ToolEmpty>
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
