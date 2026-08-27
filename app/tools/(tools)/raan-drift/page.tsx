"use client";

import { Compass, Orbit, Ruler, Timer } from "lucide-react";
import { useState } from "react";

import { calculateRaanDrift } from "@packages/backend/tools/logic/raan-drift";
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
  ToolVisual,
} from "../../components/tool-page";
import Visualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

function calculateRaanState(altitudeKm: string, inclinationDeg: string, eccentricity: string) {
  try {
    const altitude = Number.parseFloat(altitudeKm);
    const inclination = Number.parseFloat(inclinationDeg);
    const eccentricityValue = Number.parseFloat(eccentricity);
    if ([altitude, inclination, eccentricityValue].some(Number.isNaN)) {
      throw new Error("Enter valid altitude, inclination, and eccentricity values.");
    }
    return {
      result: calculateRaanDrift({
        altitudeKm: altitude,
        inclinationDeg: inclination,
        eccentricity: eccentricityValue,
      }),
      error: null,
    };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate RAAN drift.",
    };
  }
}

export default function RaanDriftCalculatorPage() {
  const [altitudeKm, setAltitudeKm] = useState("700");
  const [inclinationDeg, setInclinationDeg] = useState("98");
  const [eccentricity, setEccentricity] = useState("0.001");
  const { result, error } = calculateRaanState(altitudeKm, inclinationDeg, eccentricity);

  return (
    <ToolPage toolKey="raan-drift">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="raan-altitude"
            label="Altitude"
            unit="km"
            min="120"
            max="50000"
            step="1"
            value={altitudeKm}
            onChange={(event) => setAltitudeKm(event.target.value)}
          />
          <ToolNumberField
            id="raan-inclination"
            label="Inclination"
            unit="deg"
            min="0"
            max="180"
            step="0.1"
            value={inclinationDeg}
            onChange={(event) => setInclinationDeg(event.target.value)}
          />
          <ToolNumberField
            id="raan-eccentricity"
            label="Eccentricity"
            min="0"
            max="0.999"
            step="0.001"
            value={eccentricity}
            onChange={(event) => setEccentricity(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="RAAN drift result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Nodal precession"
              label={`${format(Math.abs(result.raanRateDegPerDay), 4)} deg/day`}
              description="The existing 3D view shows how J2 precession rotates the orbit plane's node line about Earth."
            >
              <Visualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Compass}
                label="RAAN rate"
                value={`${format(result.raanRateDegPerDay, 5)} deg/day`}
                detail={`${result.raanRateRadPerSecond.toExponential(4)} rad/s · ${result.nodalRegressionDirection}`}
              />
              <ToolMetric
                icon={Timer}
                label="Orbital period"
                value={`${format(result.orbitalPeriodMinutes, 2)} min`}
                detail="Mean two-body period"
              />
              <ToolMetric
                icon={Orbit}
                label="Semi-major axis"
                value={`${format(result.semiMajorAxisKm, 1)} km`}
                detail="Earth radius plus altitude"
              />
              <ToolMetric
                icon={Ruler}
                label="Semi-latus rectum"
                value={`${format(result.semiLatusRectumKm, 2)} km`}
                detail="Orbit geometry used by the J2 model"
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the nodal-precession visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
