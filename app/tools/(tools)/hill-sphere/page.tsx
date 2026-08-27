"use client";

import { CircleDot, Orbit, Shield } from "lucide-react";

import { calculateHillSphere } from "@packages/backend/tools/logic/hill-sphere";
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
import HillSphereVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "semiMajorAxisKm", label: "Semi-major axis", unit: "km", defaultValue: "149597870.7" },
  { key: "eccentricity", label: "Eccentricity", unit: "-", defaultValue: "0.0167" },
  { key: "bodyMassKg", label: "Body mass", unit: "kg", defaultValue: "5.9722e24" },
  { key: "primaryMassKg", label: "Primary mass", unit: "kg", defaultValue: "1.9885e30" },
];

export default function HillSphereCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateHillSphere({
        semiMajorAxisKm: values.semiMajorAxisKm,
        eccentricity: values.eccentricity,
        bodyMassKg: values.bodyMassKg,
        primaryMassKg: values.primaryMassKg,
      }),
  });

  return (
    <ToolPage toolKey="hill-sphere">
      <ToolConsole>
        <NumericToolFields toolKey="hill-sphere" fields={fields} columns="one" />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="hill-sphere result">
        {result ? (
          <>
            <ToolVisual
              title="Hill stability region"
              label={`${format(result.hillRadiusKm, 0)} km`}
              description="At periapsis, the Hill sphere approximates the region where satellites remain bound to the smaller body."
            >
              <HillSphereVisualization result={result} />
            </ToolVisual>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Hill radius"
                value={`${format(result.hillRadiusKm, 0)} km`}
                detail="evaluated at periapsis"
                icon={CircleDot}
              />
              <ToolMetric
                label="Prograde limit"
                value={`${format(result.progradeStableOrbitLimitKm, 0)} km`}
                detail="rough 0.5 RH rule"
                icon={Orbit}
              />
              <ToolMetric
                label="Retrograde limit"
                value={`${format(result.retrogradeStableOrbitLimitKm, 0)} km`}
                detail="rough 0.7 RH rule"
                icon={Shield}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the Hill-region diagram.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
