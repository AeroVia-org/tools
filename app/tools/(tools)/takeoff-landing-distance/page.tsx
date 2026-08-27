"use client";

import { ChartNoAxesCombined, PlaneLanding, PlaneTakeoff, Ruler } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  calculateLandingGroundRoll,
  calculateRunwayMargin,
  calculateTakeoffGroundRoll,
} from "@packages/backend/tools/logic/takeoff-landing-distance";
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
import { TakeoffLandingVisualization } from "./visualization";

type SpeedUnit = "m/s" | "kt";
type AccelerationUnit = "m/s2" | "ft/s2";
type DistanceUnit = "m" | "ft";
const speedUnits = ["m/s", "kt"].map((value) => ({ value, label: value }));
const accelerationUnits = [
  { value: "m/s2", label: "m/s²" },
  { value: "ft/s2", label: "ft/s²" },
];
const distanceUnits = ["m", "ft"].map((value) => ({ value, label: value }));
const formatInputValue = (value: number) => (Number.isInteger(value) ? value.toString() : value.toFixed(1));
const speedToMps = (value: number, unit: SpeedUnit) => (unit === "kt" ? value * 0.51444444444444 : value);
const accelerationToMps2 = (value: number, unit: AccelerationUnit) => (unit === "ft/s2" ? value * 0.3048 : value);
const distanceToM = (value: number, unit: DistanceUnit) => (unit === "ft" ? value * 0.3048 : value);

function calculateRunwayState(values: {
  takeoffStall: string;
  takeoffSpeedUnit: SpeedUnit;
  liftoffFactor: string;
  acceleration: string;
  accelerationUnit: AccelerationUnit;
  takeoffSafety: string;
  landingStall: string;
  landingSpeedUnit: SpeedUnit;
  approachFactor: string;
  touchdownFactor: string;
  deceleration: string;
  decelerationUnit: AccelerationUnit;
  landingSafety: string;
  availableRunway: string;
  runwayUnit: DistanceUnit;
}) {
  try {
    const parsed = {
      takeoffStallSpeedMps: speedToMps(Number.parseFloat(values.takeoffStall), values.takeoffSpeedUnit),
      liftoffSpeedFactor: Number.parseFloat(values.liftoffFactor),
      averageAccelerationMps2: accelerationToMps2(Number.parseFloat(values.acceleration), values.accelerationUnit),
      takeoffSafetyFactor: Number.parseFloat(values.takeoffSafety),
      landingStallSpeedMps: speedToMps(Number.parseFloat(values.landingStall), values.landingSpeedUnit),
      approachSpeedFactor: Number.parseFloat(values.approachFactor),
      touchdownSpeedFactor: Number.parseFloat(values.touchdownFactor),
      averageDecelerationMps2: accelerationToMps2(Number.parseFloat(values.deceleration), values.decelerationUnit),
      landingSafetyFactor: Number.parseFloat(values.landingSafety),
      availableRunwayM: distanceToM(Number.parseFloat(values.availableRunway), values.runwayUnit),
    };
    if (Object.values(parsed).some(Number.isNaN)) throw new Error("Enter valid runway-performance inputs.");
    const takeoff = calculateTakeoffGroundRoll({
      stallSpeedMps: parsed.takeoffStallSpeedMps,
      liftoffSpeedFactor: parsed.liftoffSpeedFactor,
      averageAccelerationMps2: parsed.averageAccelerationMps2,
      safetyFactor: parsed.takeoffSafetyFactor,
    });
    const landing = calculateLandingGroundRoll({
      stallSpeedMps: parsed.landingStallSpeedMps,
      approachSpeedFactor: parsed.approachSpeedFactor,
      touchdownSpeedFactor: parsed.touchdownSpeedFactor,
      averageDecelerationMps2: parsed.averageDecelerationMps2,
      safetyFactor: parsed.landingSafetyFactor,
    });
    return {
      takeoff,
      landing,
      takeoffMargin: calculateRunwayMargin({
        availableRunwayM: parsed.availableRunwayM,
        requiredRunwayM: takeoff.requiredRunwayM,
      }),
      landingMargin: calculateRunwayMargin({
        availableRunwayM: parsed.availableRunwayM,
        requiredRunwayM: landing.requiredRunwayM,
      }),
      error: null,
    };
  } catch (error) {
    return {
      takeoff: null,
      landing: null,
      takeoffMargin: null,
      landingMargin: null,
      error: error instanceof Error ? error.message : "Unable to calculate runway distance.",
    };
  }
}

export default function TakeoffLandingDistancePage() {
  const { unitSystem, isResolved } = useToolUnitPreference();
  const hasAppliedPreference = useRef(isResolved);
  const hasEditedInputs = useRef(false);
  const [takeoffStall, setTakeoffStall] = useState("26");
  const [takeoffSpeedUnit, setTakeoffSpeedUnit] = useState<SpeedUnit>(unitSystem === "imperial" ? "kt" : "m/s");
  const [liftoffFactor, setLiftoffFactor] = useState("1.2");
  const [acceleration, setAcceleration] = useState("2.4");
  const [accelerationUnit, setAccelerationUnit] = useState<AccelerationUnit>(
    unitSystem === "imperial" ? "ft/s2" : "m/s2",
  );
  const [takeoffSafety, setTakeoffSafety] = useState("1.15");
  const [landingStall, setLandingStall] = useState("24");
  const [landingSpeedUnit, setLandingSpeedUnit] = useState<SpeedUnit>(unitSystem === "imperial" ? "kt" : "m/s");
  const [approachFactor, setApproachFactor] = useState("1.3");
  const [touchdownFactor, setTouchdownFactor] = useState("0.9");
  const [deceleration, setDeceleration] = useState("2.8");
  const [decelerationUnit, setDecelerationUnit] = useState<AccelerationUnit>(
    unitSystem === "imperial" ? "ft/s2" : "m/s2",
  );
  const [landingSafety, setLandingSafety] = useState("1.67");
  const [availableRunway, setAvailableRunway] = useState("900");
  const [runwayUnit, setRunwayUnit] = useState<DistanceUnit>(unitSystem === "imperial" ? "ft" : "m");

  useEffect(() => {
    if (!isResolved || hasAppliedPreference.current || hasEditedInputs.current) return;
    if (unitSystem === "imperial") {
      setTakeoffStall(formatInputValue(26 * 1.9438444924406));
      setLandingStall(formatInputValue(24 * 1.9438444924406));
      setAcceleration(formatInputValue(2.4 * 3.2808398950131));
      setDeceleration(formatInputValue(2.8 * 3.2808398950131));
      setAvailableRunway(formatInputValue(900 * 3.2808398950131));
      setTakeoffSpeedUnit("kt");
      setLandingSpeedUnit("kt");
      setAccelerationUnit("ft/s2");
      setDecelerationUnit("ft/s2");
      setRunwayUnit("ft");
    } else {
      setTakeoffStall("26");
      setLandingStall("24");
      setAcceleration("2.4");
      setDeceleration("2.8");
      setAvailableRunway("900");
      setTakeoffSpeedUnit("m/s");
      setLandingSpeedUnit("m/s");
      setAccelerationUnit("m/s2");
      setDecelerationUnit("m/s2");
      setRunwayUnit("m");
    }
    hasAppliedPreference.current = true;
  }, [isResolved, unitSystem]);
  const markEdited = () => {
    hasEditedInputs.current = true;
  };
  const state = calculateRunwayState({
    takeoffStall,
    takeoffSpeedUnit,
    liftoffFactor,
    acceleration,
    accelerationUnit,
    takeoffSafety,
    landingStall,
    landingSpeedUnit,
    approachFactor,
    touchdownFactor,
    deceleration,
    decelerationUnit,
    landingSafety,
    availableRunway,
    runwayUnit,
  });

  return (
    <ToolPage toolKey="takeoff-landing-distance">
      <ToolConsole>
        <FieldGroup>
          <ToolQuantityField
            id="runway-takeoff-stall"
            label="Takeoff stall speed"
            value={takeoffStall}
            onChange={(event) => {
              markEdited();
              setTakeoffStall(event.target.value);
            }}
            unit={takeoffSpeedUnit}
            units={speedUnits}
            onUnitChange={(value) => {
              markEdited();
              setTakeoffSpeedUnit(value as SpeedUnit);
            }}
          />
          <ToolNumberField
            id="runway-liftoff-factor"
            label="Liftoff speed factor"
            unit="Vs"
            step="0.01"
            value={liftoffFactor}
            onChange={(event) => {
              markEdited();
              setLiftoffFactor(event.target.value);
            }}
          />
          <ToolQuantityField
            id="runway-acceleration"
            label="Average acceleration"
            value={acceleration}
            onChange={(event) => {
              markEdited();
              setAcceleration(event.target.value);
            }}
            unit={accelerationUnit}
            units={accelerationUnits}
            onUnitChange={(value) => {
              markEdited();
              setAccelerationUnit(value as AccelerationUnit);
            }}
          />
          <ToolNumberField
            id="runway-takeoff-safety"
            label="Takeoff safety factor"
            step="0.01"
            value={takeoffSafety}
            onChange={(event) => {
              markEdited();
              setTakeoffSafety(event.target.value);
            }}
          />
          <ToolQuantityField
            id="runway-landing-stall"
            label="Landing stall speed"
            value={landingStall}
            onChange={(event) => {
              markEdited();
              setLandingStall(event.target.value);
            }}
            unit={landingSpeedUnit}
            units={speedUnits}
            onUnitChange={(value) => {
              markEdited();
              setLandingSpeedUnit(value as SpeedUnit);
            }}
          />
          <ToolNumberField
            id="runway-approach-factor"
            label="Approach speed factor"
            unit="Vs"
            step="0.01"
            value={approachFactor}
            onChange={(event) => {
              markEdited();
              setApproachFactor(event.target.value);
            }}
          />
          <ToolNumberField
            id="runway-touchdown-factor"
            label="Touchdown speed factor"
            unit="Vapp"
            step="0.01"
            value={touchdownFactor}
            onChange={(event) => {
              markEdited();
              setTouchdownFactor(event.target.value);
            }}
          />
          <ToolQuantityField
            id="runway-deceleration"
            label="Average deceleration"
            value={deceleration}
            onChange={(event) => {
              markEdited();
              setDeceleration(event.target.value);
            }}
            unit={decelerationUnit}
            units={accelerationUnits}
            onUnitChange={(value) => {
              markEdited();
              setDecelerationUnit(value as AccelerationUnit);
            }}
          />
          <ToolNumberField
            id="runway-landing-safety"
            label="Landing safety factor"
            step="0.01"
            value={landingSafety}
            onChange={(event) => {
              markEdited();
              setLandingSafety(event.target.value);
            }}
          />
          <ToolQuantityField
            id="runway-available"
            label="Available runway"
            value={availableRunway}
            onChange={(event) => {
              markEdited();
              setAvailableRunway(event.target.value);
            }}
            unit={runwayUnit}
            units={distanceUnits}
            onUnitChange={(value) => {
              markEdited();
              setRunwayUnit(value as DistanceUnit);
            }}
          />
        </FieldGroup>
        <ToolError message={state.error} />
      </ToolConsole>

      <ToolOutput aria-label="Takeoff and landing result">
        {state.takeoff && state.landing && state.takeoffMargin && state.landingMargin ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Runway distance check"
              label={`${state.takeoffMargin.availableRunwayM.toFixed(0)} m available`}
              description="The existing runway and sensitivity views compare ground roll, factored required distance, and available margin."
            >
              <TakeoffLandingVisualization
                takeoff={state.takeoff}
                landing={state.landing}
                takeoffMargin={state.takeoffMargin}
                landingMargin={state.landingMargin}
              />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={PlaneTakeoff}
                label="Takeoff roll"
                value={`${state.takeoff.groundRollM.toFixed(0)} m`}
                detail={`Required ${state.takeoff.requiredRunwayM.toFixed(0)} m`}
              />
              <ToolMetric
                icon={PlaneLanding}
                label="Landing roll"
                value={`${state.landing.groundRollM.toFixed(0)} m`}
                detail={`Required ${state.landing.requiredRunwayM.toFixed(0)} m`}
              />
              <ToolMetric
                icon={Ruler}
                label="Takeoff margin"
                value={`${state.takeoffMargin.marginM.toFixed(0)} m`}
                detail={`${state.takeoffMargin.marginPercent.toFixed(1)}% available`}
              />
              <ToolMetric
                icon={ChartNoAxesCombined}
                label="Landing margin"
                value={`${state.landingMargin.marginM.toFixed(0)} m`}
                detail={`${state.landingMargin.marginPercent.toFixed(1)}% available`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the runway-distance visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
