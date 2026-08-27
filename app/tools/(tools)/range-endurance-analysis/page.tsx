"use client";

import { Clock, Fuel, Gauge, Route } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  calculateRangeEndurance,
  calculateRequiredFuelFractionForEndurance,
  calculateRequiredFuelFractionForRange,
} from "@packages/backend/tools/logic/range-endurance-analysis";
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
import { RangeEnduranceVisualization } from "./visualization";

type SpeedUnit = "m/s" | "kt";
type RangeUnit = "km" | "nmi";
type WeightUnit = "kg" | "N" | "lbf";

const weightUnits = ["kg", "N", "lbf"].map((value) => ({ value, label: value }));
const speedUnits = ["m/s", "kt"].map((value) => ({ value, label: value }));
const rangeUnits = ["km", "nmi"].map((value) => ({ value, label: value }));
const formatInputValue = (value: number) =>
  Number.isInteger(value)
    ? value.toString()
    : new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 }).format(value).replace(/,/g, "");
const weightToN = (value: number, unit: WeightUnit) =>
  unit === "kg" ? value * 9.80665 : unit === "lbf" ? value * 4.4482216152605 : value;
const speedToMps = (value: number, unit: SpeedUnit) => (unit === "kt" ? value * 0.514444444 : value);
const rangeToKm = (value: number, unit: RangeUnit) => (unit === "nmi" ? value * 1.852 : value);

function calculateRangeState(values: {
  initialWeight: string;
  initialWeightUnit: WeightUnit;
  finalWeight: string;
  finalWeightUnit: WeightUnit;
  cruiseSpeed: string;
  cruiseSpeedUnit: SpeedUnit;
  specificFuelConsumption: string;
  liftToDragRatio: string;
  targetRange: string;
  targetRangeUnit: RangeUnit;
  targetEnduranceHours: string;
}) {
  try {
    const parsed = {
      initialWeight: weightToN(Number.parseFloat(values.initialWeight), values.initialWeightUnit),
      finalWeight: weightToN(Number.parseFloat(values.finalWeight), values.finalWeightUnit),
      cruiseSpeed: speedToMps(Number.parseFloat(values.cruiseSpeed), values.cruiseSpeedUnit),
      specificFuelConsumption: Number.parseFloat(values.specificFuelConsumption),
      liftToDragRatio: Number.parseFloat(values.liftToDragRatio),
    };
    const targetRange = rangeToKm(Number.parseFloat(values.targetRange), values.targetRangeUnit);
    const targetEndurance = Number.parseFloat(values.targetEnduranceHours);
    if (Object.values(parsed).some(Number.isNaN)) {
      throw new Error("Enter valid numbers for the aircraft and cruise inputs.");
    }
    return {
      result: calculateRangeEndurance(parsed),
      rangeFuel: Number.isNaN(targetRange)
        ? null
        : calculateRequiredFuelFractionForRange({
            targetRangeKm: targetRange,
            cruiseSpeed: parsed.cruiseSpeed,
            specificFuelConsumption: parsed.specificFuelConsumption,
            liftToDragRatio: parsed.liftToDragRatio,
          }),
      enduranceFuel: Number.isNaN(targetEndurance)
        ? null
        : calculateRequiredFuelFractionForEndurance({
            targetEnduranceHours: targetEndurance,
            specificFuelConsumption: parsed.specificFuelConsumption,
            liftToDragRatio: parsed.liftToDragRatio,
          }),
      error: null,
    };
  } catch (error) {
    return {
      result: null,
      rangeFuel: null,
      enduranceFuel: null,
      error: error instanceof Error ? error.message : "Unable to calculate range and endurance.",
    };
  }
}

export default function RangeEnduranceAnalysisPage() {
  const { unitSystem, isResolved: isUnitPreferenceResolved } = useToolUnitPreference();
  const hasAppliedResolvedUnitPreference = useRef(isUnitPreferenceResolved);
  const hasEditedInputs = useRef(false);
  const [initialWeight, setInitialWeight] = useState("80000");
  const [initialWeightUnit, setInitialWeightUnit] = useState<WeightUnit>(unitSystem === "imperial" ? "lbf" : "kg");
  const [finalWeight, setFinalWeight] = useState("60000");
  const [finalWeightUnit, setFinalWeightUnit] = useState<WeightUnit>(unitSystem === "imperial" ? "lbf" : "kg");
  const [cruiseSpeed, setCruiseSpeed] = useState("230");
  const [cruiseSpeedUnit, setCruiseSpeedUnit] = useState<SpeedUnit>(unitSystem === "imperial" ? "kt" : "m/s");
  const [specificFuelConsumption, setSpecificFuelConsumption] = useState("0.6");
  const [liftToDragRatio, setLiftToDragRatio] = useState("17");
  const [targetRange, setTargetRange] = useState("5000");
  const [targetRangeUnit, setTargetRangeUnit] = useState<RangeUnit>(unitSystem === "imperial" ? "nmi" : "km");
  const [targetEnduranceHours, setTargetEnduranceHours] = useState("5");

  useEffect(() => {
    if (!isUnitPreferenceResolved || hasAppliedResolvedUnitPreference.current || hasEditedInputs.current) return;
    if (unitSystem === "imperial") {
      setInitialWeightUnit("lbf");
      setFinalWeightUnit("lbf");
      setCruiseSpeed(formatInputValue(230 / 0.514444444));
      setCruiseSpeedUnit("kt");
      setTargetRange(formatInputValue(5000 / 1.852));
      setTargetRangeUnit("nmi");
    } else {
      setInitialWeightUnit("kg");
      setFinalWeightUnit("kg");
      setCruiseSpeed("230");
      setCruiseSpeedUnit("m/s");
      setTargetRange("5000");
      setTargetRangeUnit("km");
    }
    hasAppliedResolvedUnitPreference.current = true;
  }, [isUnitPreferenceResolved, unitSystem]);

  const markEdited = () => {
    hasEditedInputs.current = true;
  };
  const { result, rangeFuel, enduranceFuel, error } = calculateRangeState({
    initialWeight,
    initialWeightUnit,
    finalWeight,
    finalWeightUnit,
    cruiseSpeed,
    cruiseSpeedUnit,
    specificFuelConsumption,
    liftToDragRatio,
    targetRange,
    targetRangeUnit,
    targetEnduranceHours,
  });

  return (
    <ToolPage toolKey="range-endurance-analysis">
      <ToolConsole>
        <FieldGroup>
          <ToolQuantityField
            id="range-initial-weight"
            label="Initial weight"
            value={initialWeight}
            onChange={(event) => {
              markEdited();
              setInitialWeight(event.target.value);
            }}
            unit={initialWeightUnit}
            units={weightUnits}
            onUnitChange={(value) => {
              markEdited();
              setInitialWeightUnit(value as WeightUnit);
            }}
          />
          <ToolQuantityField
            id="range-final-weight"
            label="Final weight"
            value={finalWeight}
            onChange={(event) => {
              markEdited();
              setFinalWeight(event.target.value);
            }}
            unit={finalWeightUnit}
            units={weightUnits}
            onUnitChange={(value) => {
              markEdited();
              setFinalWeightUnit(value as WeightUnit);
            }}
          />
          <ToolQuantityField
            id="range-cruise-speed"
            label="Cruise speed"
            value={cruiseSpeed}
            onChange={(event) => {
              markEdited();
              setCruiseSpeed(event.target.value);
            }}
            unit={cruiseSpeedUnit}
            units={speedUnits}
            onUnitChange={(value) => {
              markEdited();
              setCruiseSpeedUnit(value as SpeedUnit);
            }}
          />
          <ToolNumberField
            id="range-lift-drag"
            label="Lift-to-drag ratio"
            unit="L/D"
            value={liftToDragRatio}
            onChange={(event) => {
              markEdited();
              setLiftToDragRatio(event.target.value);
            }}
          />
          <ToolNumberField
            id="range-sfc"
            label="Specific fuel consumption"
            unit="1/hr"
            value={specificFuelConsumption}
            onChange={(event) => {
              markEdited();
              setSpecificFuelConsumption(event.target.value);
            }}
          />
          <ToolQuantityField
            id="range-target"
            label="Target range"
            value={targetRange}
            onChange={(event) => {
              markEdited();
              setTargetRange(event.target.value);
            }}
            unit={targetRangeUnit}
            units={rangeUnits}
            onUnitChange={(value) => {
              markEdited();
              setTargetRangeUnit(value as RangeUnit);
            }}
          />
          <ToolNumberField
            id="range-target-endurance"
            label="Target endurance"
            unit="hr"
            value={targetEnduranceHours}
            onChange={(event) => {
              markEdited();
              setTargetEnduranceHours(event.target.value);
            }}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Range and endurance result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Breguet fuel check"
              label={`${result.rangeKm.toLocaleString(undefined, { maximumFractionDigits: 0 })} km`}
              description="The existing comparison shows available fuel against the fractions required for the target range and endurance."
            >
              <RangeEnduranceVisualization result={result} rangeFuel={rangeFuel} enduranceFuel={enduranceFuel} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Route}
                label="Range"
                value={`${result.rangeKm.toLocaleString(undefined, { maximumFractionDigits: 0 })} km`}
                detail={`${result.rangeNm.toFixed(0)} nautical miles`}
              />
              <ToolMetric
                icon={Clock}
                label="Endurance"
                value={`${result.enduranceHours.toFixed(2)} hr`}
                detail={`${result.enduranceMinutes.toFixed(0)} minutes`}
              />
              <ToolMetric
                icon={Fuel}
                label="Fuel fraction"
                value={`${(result.fuelFraction * 100).toFixed(1)}%`}
                detail={`Wi/Wf = ${result.weightRatio.toFixed(3)}`}
              />
              <ToolMetric
                icon={Gauge}
                label="Cruise efficiency"
                value={`${result.liftToDragRatio.toFixed(1)} L/D`}
                detail={`SFC ${result.specificFuelConsumption.toFixed(3)} 1/hr`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the Breguet fuel comparison.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
