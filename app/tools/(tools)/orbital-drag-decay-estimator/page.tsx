"use client";

import { Clock3, Scale, TrendingDown } from "lucide-react";

import { calculateOrbitalDragDecayEstimator } from "@packages/backend/tools/logic/orbital-drag-decay-estimator";
import { Separator } from "@packages/ui/components/ui/separator";
import { NumericToolFields, useNumericToolForm } from "../../components/numeric-tool-form";
import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolOutput,
  ToolPage,
  ToolVisual,
} from "../../components/tool-page";
import OrbitalDragDecayEstimatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "orbitRadiusKm", label: "Orbital radius from center", unit: "km", defaultValue: "6778.137" },
  { key: "densityKgM3", label: "Atmospheric density", unit: "kg/m3", defaultValue: "1e-11" },
  { key: "dragCoefficient", label: "Drag coefficient", unit: "Cd", defaultValue: "2.2" },
  { key: "areaM2", label: "Reference area", unit: "m2", defaultValue: "4" },
  { key: "massKg", label: "Spacecraft mass", unit: "kg", defaultValue: "500" },
  {
    key: "gravitationalParameterKm3S2",
    label: "Gravitational parameter",
    unit: "km3/s2",
    defaultValue: "398600.4418",
  },
];

export default function OrbitalDragDecayEstimatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateOrbitalDragDecayEstimator({
        orbitRadiusKm: values.orbitRadiusKm,
        densityKgM3: values.densityKgM3,
        dragCoefficient: values.dragCoefficient,
        areaM2: values.areaM2,
        massKg: values.massKg,
        gravitationalParameterKm3S2: values.gravitationalParameterKm3S2,
      }),
  });

  return (
    <ToolPage toolKey="orbital-drag-decay-estimator">
      <ToolConsole>
        <NumericToolFields toolKey="orbital-drag-decay-estimator" fields={fields} columns="one" />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="orbital-drag-decay-estimator result">
        {result ? (
          <>
            <ToolVisual
              title="Atmospheric drag decay"
              label={`${format(result.decayRateMPerDay, 1)} m/day`}
              description="Drag removes orbital energy, shrinking a nearly circular path into a slow inward spiral."
            >
              <OrbitalDragDecayEstimatorVisualization result={result} />
            </ToolVisual>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Decay rate"
                value={`${format(result.decayRateMPerDay)} m/day`}
                detail={`${format(result.decayPerOrbitM, 1)} m per orbit`}
                icon={TrendingDown}
              />
              <ToolMetric
                label="Orbit period"
                value={`${format(result.orbitalPeriodS / 60)} min`}
                detail="circular Kepler period"
                icon={Clock3}
              />
              <ToolMetric
                label="Ballistic coefficient"
                value={`${format(result.ballisticCoefficientKgM2)} kg/m²`}
                detail="mass divided by Cd A"
                icon={Scale}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the decay diagram.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
