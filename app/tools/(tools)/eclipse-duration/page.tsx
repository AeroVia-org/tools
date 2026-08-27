"use client";

import { Clock, DraftingCompass, Moon } from "lucide-react";

import { calculateCircularOrbitEclipse } from "@packages/backend/tools/logic/eclipse-duration";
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
import EclipseDurationVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "orbitAltitudeKm", label: "Orbit altitude", unit: "km", defaultValue: "4000" },
  { key: "betaAngleDeg", label: "Beta angle", unit: "deg", defaultValue: "0" },
  { key: "bodyRadiusKm", label: "Body radius", unit: "km", defaultValue: "6378.137" },
  { key: "gravitationalParameterKm3S2", label: "Gravitational parameter", unit: "km³/s²", defaultValue: "398600.4418" },
];

export default function EclipseDurationCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateCircularOrbitEclipse({
        orbitAltitudeKm: values.orbitAltitudeKm,
        betaAngleDeg: values.betaAngleDeg,
        bodyRadiusKm: values.bodyRadiusKm,
        gravitationalParameterKm3S2: values.gravitationalParameterKm3S2,
      }),
  });

  return (
    <ToolPage toolKey="eclipse-duration">
      <ToolConsole>
        <NumericToolFields toolKey="eclipse-duration" fields={fields} />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Eclipse duration"
                value={
                  result.eclipseDurationMinutes === null ? "No eclipse" : `${format(result.eclipseDurationMinutes)} min`
                }
                detail={`${format(result.eclipseFraction * 100)}% of orbit`}
                icon={Moon}
              />
              <ToolMetric
                label="Orbital period"
                value={`${format(result.orbitalPeriodSeconds / 60)} min`}
                detail={`Critical beta ${format(result.criticalBetaAngleDeg)}°`}
                icon={Clock}
              />
              <ToolMetric
                label="Eclipse half-angle"
                value={
                  result.eclipseHalfAngleDeg === null ? "Not applicable" : `${format(result.eclipseHalfAngleDeg, 3)}°`
                }
                icon={DraftingCompass}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="eclipse-duration result">
        {result ? (
          <ToolVisual
            title="Orbit and shadow"
            description={
              result.eclipseDurationMinutes === null
                ? "At this beta angle, the projected shadow stops short of the circular orbit."
                : "The highlighted arc is the part of the circular orbit inside the body’s cylindrical shadow."
            }
          >
            <EclipseDurationVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the eclipse geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
