"use client";

import { convertToolInput } from "../../components/tool-canonical-number-field";

import { useToolUnits } from "../../components/use-tool-units";

import { Gauge, Plane, TrendingDown, Zap } from "lucide-react";
import { useState } from "react";

import {
  calculateDragPolarPerformance,
  calculatePerformanceAtSpeed,
  generatePerformanceCurve,
} from "@packages/backend/tools/logic/aircraft-performance-basics";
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
import { AircraftPerformanceVisualization } from "./visualization";

type ForceUnit = "N" | "lbf";
type AreaUnit = "m2" | "ft2";
type DensityUnit = "kg/m3" | "slug/ft3";
type SpeedUnit = "m/s" | "kt";

const forceUnitOptions = [
  { value: "N", label: "N" },
  { value: "lbf", label: "lbf" },
];
const areaUnitOptions = [
  { value: "m2", label: "m²" },
  { value: "ft2", label: "ft²" },
];
const densityUnitOptions = [
  { value: "kg/m3", label: "kg/m³" },
  { value: "slug/ft3", label: "slug/ft³" },
];
const speedUnitOptions = [
  { value: "m/s", label: "m/s" },
  { value: "kt", label: "kt" },
];

const LBF_TO_N = 4.4482216152605;
const M2_TO_FT2 = 10.76391041671;
const FT2_TO_M2 = 0.09290304;
const KG_M3_TO_SLUG_FT3 = 0.001940320323631;
const SLUG_FT3_TO_KG_M3 = 515.3788183932;
const MPS_TO_KT = 1.9438444924406;
const KT_TO_MPS = 0.51444444444444;

function formatInputValue(value: number) {
  return String(Number(value.toPrecision(12)));
}

function forceToN(value: number, unit: ForceUnit) {
  return unit === "lbf" ? value * LBF_TO_N : value;
}

function areaToM2(value: number, unit: AreaUnit) {
  return unit === "ft2" ? value * FT2_TO_M2 : value;
}

function densityToKgM3(value: number, unit: DensityUnit) {
  return unit === "slug/ft3" ? value * SLUG_FT3_TO_KG_M3 : value;
}

function speedToMps(value: number, unit: SpeedUnit) {
  return unit === "kt" ? value * KT_TO_MPS : value;
}

function calculatePerformanceState(values: {
  weight: string;
  weightUnit: ForceUnit;
  wingArea: string;
  areaUnit: AreaUnit;
  aspectRatio: string;
  oswaldEfficiency: string;
  zeroLiftDragCoefficient: string;
  airDensity: string;
  densityUnit: DensityUnit;
  trueAirspeed: string;
  speedUnit: SpeedUnit;
}) {
  try {
    const parsed = {
      weightN: forceToN(Number.parseFloat(values.weight), values.weightUnit),
      wingAreaM2: areaToM2(Number.parseFloat(values.wingArea), values.areaUnit),
      aspectRatio: Number.parseFloat(values.aspectRatio),
      oswaldEfficiency: Number.parseFloat(values.oswaldEfficiency),
      zeroLiftDragCoefficient: Number.parseFloat(values.zeroLiftDragCoefficient),
      airDensityKgM3: densityToKgM3(Number.parseFloat(values.airDensity), values.densityUnit),
      trueAirspeedMps: speedToMps(Number.parseFloat(values.trueAirspeed), values.speedUnit),
    };

    if (Object.values(parsed).some(Number.isNaN)) {
      throw new Error("Please enter valid numbers for the aircraft and atmosphere inputs.");
    }

    const common = {
      weightN: parsed.weightN,
      wingAreaM2: parsed.wingAreaM2,
      aspectRatio: parsed.aspectRatio,
      oswaldEfficiency: parsed.oswaldEfficiency,
      zeroLiftDragCoefficient: parsed.zeroLiftDragCoefficient,
      airDensityKgM3: parsed.airDensityKgM3,
    };

    return {
      optimum: calculateDragPolarPerformance(common),
      speedPoint: calculatePerformanceAtSpeed({ ...common, trueAirspeedMps: parsed.trueAirspeedMps }),
      curve: generatePerformanceCurve({ ...common, minSpeedMps: 20, maxSpeedMps: 95, pointCount: 56 }),
      error: null,
    };
  } catch (caughtError) {
    return {
      optimum: null,
      speedPoint: null,
      curve: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate aircraft performance.",
    };
  }
}

export default function AircraftPerformanceBasicsPage() {
  const { unitSystem } = useToolUnitPreference();

  return <AircraftPerformanceWorkspace unitSystem={unitSystem} />;
}

function AircraftPerformanceWorkspace({ unitSystem }: { unitSystem: "metric" | "imperial" }) {
  const units = useToolUnits();
  const isImperial = unitSystem === "imperial";
  const [weight, setWeight] = useState(isImperial ? formatInputValue(10000 / LBF_TO_N) : "10000");
  const [weightUnit, setWeightUnit] = useState<ForceUnit>(isImperial ? "lbf" : "N");
  const [wingArea, setWingArea] = useState(isImperial ? formatInputValue(16.2 * M2_TO_FT2) : "16.2");
  const [areaUnit, setAreaUnit] = useState<AreaUnit>(isImperial ? "ft2" : "m2");
  const [aspectRatio, setAspectRatio] = useState("7.32");
  const [oswaldEfficiency, setOswaldEfficiency] = useState("0.8");
  const [zeroLiftDragCoefficient, setZeroLiftDragCoefficient] = useState("0.025");
  const [airDensity, setAirDensity] = useState(isImperial ? formatInputValue(1.225 * KG_M3_TO_SLUG_FT3) : "1.225");
  const [densityUnit, setDensityUnit] = useState<DensityUnit>(isImperial ? "slug/ft3" : "kg/m3");
  const [trueAirspeed, setTrueAirspeed] = useState(isImperial ? formatInputValue(45 * MPS_TO_KT) : "45");
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>(isImperial ? "kt" : "m/s");

  const { optimum, speedPoint, curve, error } = calculatePerformanceState({
    weight,
    weightUnit,
    wingArea,
    areaUnit,
    aspectRatio,
    oswaldEfficiency,
    zeroLiftDragCoefficient,
    airDensity,
    densityUnit,
    trueAirspeed,
    speedUnit,
  });

  return (
    <ToolPage toolKey="aircraft-performance-basics">
      <ToolConsole>
        <FieldGroup>
          <ToolQuantityField
            id="weight"
            label="Weight"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            unit={weightUnit}
            units={forceUnitOptions}
            onUnitChange={(unit) => {
              setWeight(convertToolInput(weight, weightUnit, unit));
              setWeightUnit(unit as ForceUnit);
            }}
          />
          <ToolQuantityField
            id="wing-area"
            label="Wing area"
            value={wingArea}
            onChange={(event) => setWingArea(event.target.value)}
            unit={areaUnit}
            units={areaUnitOptions}
            onUnitChange={(unit) => {
              setWingArea(convertToolInput(wingArea, areaUnit, unit));
              setAreaUnit(unit as AreaUnit);
            }}
          />
          <ToolNumberField
            id="aspect-ratio"
            label="Aspect ratio"
            step="0.01"
            value={aspectRatio}
            onChange={(event) => setAspectRatio(event.target.value)}
          />
          <ToolNumberField
            id="oswald"
            label="Oswald efficiency"
            step="0.01"
            value={oswaldEfficiency}
            onChange={(event) => setOswaldEfficiency(event.target.value)}
          />
          <ToolNumberField
            id="cd0"
            label="Zero-lift drag coefficient"
            step="0.001"
            value={zeroLiftDragCoefficient}
            onChange={(event) => setZeroLiftDragCoefficient(event.target.value)}
          />
          <ToolQuantityField
            id="density"
            label="Air density"
            step="0.001"
            value={airDensity}
            onChange={(event) => setAirDensity(event.target.value)}
            unit={densityUnit}
            units={densityUnitOptions}
            onUnitChange={(unit) => {
              setAirDensity(convertToolInput(airDensity, densityUnit, unit));
              setDensityUnit(unit as DensityUnit);
            }}
          />
          <ToolQuantityField
            id="airspeed"
            label="Selected true airspeed"
            value={trueAirspeed}
            onChange={(event) => setTrueAirspeed(event.target.value)}
            unit={speedUnit}
            units={speedUnitOptions}
            onUnitChange={(unit) => {
              setTrueAirspeed(convertToolInput(trueAirspeed, speedUnit, unit));
              setSpeedUnit(unit as SpeedUnit);
            }}
          />
        </FieldGroup>

        <ToolError message={error} />

        {optimum && speedPoint && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Maximum L/D"
                value={optimum.maximumLiftToDragRatio.toFixed(2)}
                detail={`CL ${optimum.optimumLiftCoefficient.toFixed(3)}`}
                icon={Plane}
              />
              <ToolMetric
                label="Minimum drag"
                value={`${units.format(optimum.minimumDragSpeedMps, "m/s", 1)}`}
                detail={`${units.format(optimum.dragAtMinimumDragN, "N", 0)} drag`}
                icon={TrendingDown}
              />
              <ToolMetric
                label="Selected L/D"
                value={speedPoint.liftToDragRatio.toFixed(2)}
                detail={`CD ${speedPoint.dragCoefficient.toFixed(4)}`}
                icon={Gauge}
              />
              <ToolMetric
                label="Power required"
                value={`${units.format(speedPoint.powerRequiredW / 1000, "kW", 1)}`}
                detail={`${units.format(speedPoint.dragN, "N", 0)} drag`}
                icon={Zap}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="aircraft-performance-basics result">
        {optimum && speedPoint && curve ? (
          <ToolVisual
            title="Drag and power across airspeed"
            label={`${units.format(speedPoint.trueAirspeedMps, "m/s", 1)} selected`}
            description="The parabolic drag polar reveals minimum drag, maximum lift-to-drag ratio, and the power required at the selected speed."
          >
            <AircraftPerformanceVisualization optimum={optimum} speedPoint={speedPoint} curve={curve} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the performance curves.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
