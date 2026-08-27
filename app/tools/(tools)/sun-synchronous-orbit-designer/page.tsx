"use client";

import { Clock3, Compass, Orbit, Sun } from "lucide-react";
import { useState } from "react";

import { calculateSunSynchronousOrbit } from "@packages/backend/tools/logic/sun-synchronous-orbit-designer";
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
import { SunSynchronousOrbitVisualization } from "./visualization";

function calculateSsoState(values: { altitude: string; eccentricity: string; raanDrift: string }) {
  try {
    const parsed = {
      altitudeKm: Number.parseFloat(values.altitude),
      eccentricity: Number.parseFloat(values.eccentricity),
      targetRaanDriftDegPerDay: Number.parseFloat(values.raanDrift),
    };

    if (Object.values(parsed).some(Number.isNaN)) {
      throw new Error("Please enter valid numbers for altitude, eccentricity, and target RAAN drift.");
    }

    return { result: calculateSunSynchronousOrbit(parsed), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to design the sun-synchronous orbit.",
    };
  }
}

export default function SunSynchronousOrbitDesignerPage() {
  const [altitude, setAltitude] = useState("705");
  const [eccentricity, setEccentricity] = useState("0");
  const [raanDrift, setRaanDrift] = useState("0.9856473321");

  const { result, error } = calculateSsoState({ altitude, eccentricity, raanDrift });

  return (
    <ToolPage toolKey="sun-synchronous-orbit-designer">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="altitude"
            label="Altitude"
            unit="km"
            value={altitude}
            onChange={(event) => setAltitude(event.target.value)}
          />
          <ToolNumberField
            id="eccentricity"
            label="Eccentricity"
            step="0.001"
            value={eccentricity}
            onChange={(event) => setEccentricity(event.target.value)}
          />
          <ToolNumberField
            id="raan-drift"
            label="Target RAAN drift"
            unit="deg/day"
            step="0.0001"
            value={raanDrift}
            onChange={(event) => setRaanDrift(event.target.value)}
          />
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Required inclination"
                value={`${result.inclinationDeg.toFixed(3)} deg`}
                detail={result.isRetrograde ? "retrograde sun-sync plane" : "not retrograde"}
                icon={Compass}
              />
              <ToolMetric
                label="RAAN precession"
                value={`${result.nodalPrecessionDegPerDay.toFixed(6)} deg/day`}
                detail={`${result.targetRaanDriftDegPerYear.toFixed(2)} deg/year target`}
                icon={Sun}
              />
              <ToolMetric
                label="Orbital period"
                value={`${result.orbitalPeriodMinutes.toFixed(2)} min`}
                detail={`a = ${result.semiMajorAxisKm.toFixed(1)} km`}
                icon={Orbit}
              />
              <ToolMetric
                label="Local time drift"
                value={`${result.localSolarTimeDriftMinutesPerDay.toFixed(4)} min/day`}
                detail="near zero means Sun-synchronous"
                icon={Clock3}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="sun-synchronous-orbit-designer result">
        {result ? (
          <ToolVisual
            title="Sun-synchronous geometry"
            label={`${result.altitudeKm.toFixed(0)} km · ${result.inclinationDeg.toFixed(2)}°`}
            description="J2 precession rotates the node line with the Sun."
          >
            <SunSynchronousOrbitVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Enter a reachable design point to restore the orbit geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
