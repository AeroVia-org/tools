"use client";

import { CircleDot, Percent, Ruler, Scale } from "lucide-react";

import { calculateSphereOfInfluence } from "@packages/backend/tools/logic/sphere-of-influence";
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
import SphereOfInfluenceVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "semiMajorAxisKm", label: "Semi-major axis", unit: "km", defaultValue: "149597870.7" },
  { key: "bodyMassKg", label: "Body mass", unit: "kg", defaultValue: "5.9722e24" },
  { key: "primaryMassKg", label: "Primary mass", unit: "kg", defaultValue: "1.9885e30" },
];

export default function SphereOfInfluenceCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateSphereOfInfluence({
        semiMajorAxisKm: values.semiMajorAxisKm,
        bodyMassKg: values.bodyMassKg,
        primaryMassKg: values.primaryMassKg,
      }),
  });
  const soiOrbitPercent = result ? (result.sphereOfInfluenceRadiusKm / result.semiMajorAxisKm) * 100 : 0;

  return (
    <ToolPage toolKey="sphere-of-influence">
      <ToolConsole>
        <NumericToolFields toolKey="sphere-of-influence" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Sphere of influence"
                value={`${format(result.sphereOfInfluenceRadiusKm, 0)} km`}
                detail="Laplace patched-conic radius"
                icon={CircleDot}
              />
              <ToolMetric
                label="Orbit size"
                value={`${format(result.semiMajorAxisKm, 0)} km`}
                detail="secondary-body semi-major axis"
                icon={Ruler}
              />
              <ToolMetric
                label="SOI / orbit"
                value={`${format(soiOrbitPercent, 3)}%`}
                detail="boundary size relative to orbit"
                icon={Percent}
              />
              <ToolMetric
                label="Mass ratio"
                value={result.massRatio.toExponential(4)}
                detail="secondary / primary"
                icon={Scale}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="sphere-of-influence result">
        {result ? (
          <ToolVisual
            title="Patched-conic boundary"
            label={`${format(result.sphereOfInfluenceRadiusKm, 0)} km SOI`}
            description="The enlarged local boundary shows where a patched-conic model switches to body-centered motion."
          >
            <SphereOfInfluenceVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the patched-conic boundary.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
