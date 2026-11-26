"use client";

import { ToolCanonicalNumberField } from "../../components/tool-canonical-number-field";

import { useToolUnits } from "../../components/use-tool-units";
import { ArrowDownToLine, ArrowUpFromLine, CircleDot, Compass, Orbit, Satellite, Timer } from "lucide-react";
import { useState } from "react";

import { calculateOrbitalElementsFromStateVector } from "@packages/backend/tools/logic/orbital-elements";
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
import { OrbitalElementsVisualization } from "./visualization";

function calculateElementsState(values: {
  mu: string;
  rx: string;
  ry: string;
  rz: string;
  vx: string;
  vy: string;
  vz: string;
}) {
  try {
    const parsed = {
      gravitationalParameterKm3S2: Number.parseFloat(values.mu),
      positionKm: {
        x: Number.parseFloat(values.rx),
        y: Number.parseFloat(values.ry),
        z: Number.parseFloat(values.rz),
      },
      velocityKms: {
        x: Number.parseFloat(values.vx),
        y: Number.parseFloat(values.vy),
        z: Number.parseFloat(values.vz),
      },
    };
    const scalars = [
      parsed.gravitationalParameterKm3S2,
      ...Object.values(parsed.positionKm),
      ...Object.values(parsed.velocityKms),
    ];
    if (scalars.some(Number.isNaN)) throw new Error("Enter valid numbers for mu, position, and velocity.");
    return { elements: calculateOrbitalElementsFromStateVector(parsed), error: null };
  } catch (error) {
    return {
      elements: null,
      error: error instanceof Error ? error.message : "Unable to calculate orbital elements.",
    };
  }
}

export default function OrbitalElementsCalculatorPage() {
  const displayUnits = useToolUnits();
  const [mu, setMu] = useState("398600");
  const [rx, setRx] = useState("-6045");
  const [ry, setRy] = useState("-3490");
  const [rz, setRz] = useState("2500");
  const [vx, setVx] = useState("-3.457");
  const [vy, setVy] = useState("6.618");
  const [vz, setVz] = useState("2.533");
  const { elements, error } = calculateElementsState({ mu, rx, ry, rz, vx, vy, vz });

  return (
    <ToolPage toolKey="orbital-elements">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="orbital-elements-mu"
            label="Gravitational parameter"
            unit="km³/s²"
            value={mu}
            onChange={(event) => setMu(event.target.value)}
          />
          <VectorInputs
            title="Position vector"
            unit="km"
            prefix="orbital-position"
            values={[rx, ry, rz]}
            setters={[setRx, setRy, setRz]}
          />
          <VectorInputs
            title="Velocity vector"
            unit="km/s"
            prefix="orbital-velocity"
            values={[vx, vy, vz]}
            setters={[setVx, setVy, setVz]}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Orbital elements result">
        {elements ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="3D orbital geometry"
              label={`${capitalize(elements.orbitType)} orbit`}
              description="The existing spatial view preserves inclination, RAAN, periapsis direction, and the current radius vector."
            >
              <OrbitalElementsVisualization elements={elements} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Orbit}
                label="Orbit type"
                value={capitalize(elements.orbitType)}
                detail={`${capitalize(elements.planeType)} plane`}
              />
              <ToolMetric
                icon={CircleDot}
                label="Semi-major axis"
                value={
                  elements.semiMajorAxisKm === null
                    ? "Not finite"
                    : displayUnits.format(elements.semiMajorAxisKm, "km", 1)
                }
                detail={`Eccentricity ${elements.eccentricity.toFixed(5)}`}
              />
              <ToolMetric
                icon={Compass}
                label="Orientation"
                value={`i ${elements.inclinationDeg.toFixed(2)} deg`}
                detail={`RAAN ${elements.raanDeg.toFixed(2)} deg, omega ${elements.argumentOfPeriapsisDeg.toFixed(2)} deg`}
              />
              <ToolMetric
                icon={Satellite}
                label="Spacecraft location"
                value={`nu ${elements.trueAnomalyDeg.toFixed(2)} deg`}
                detail={`${displayUnits.format(elements.radiusKm, "km", 1)} at ${displayUnits.format(elements.speedKms, "km/s", 3)}`}
              />
              <ToolMetric
                icon={ArrowDownToLine}
                label="Periapsis radius"
                value={`${displayUnits.format(elements.periapsisRadiusKm, "km", 1)}`}
              />
              <ToolMetric
                icon={ArrowUpFromLine}
                label="Apoapsis radius"
                value={
                  elements.apoapsisRadiusKm === null
                    ? "Not finite"
                    : displayUnits.format(elements.apoapsisRadiusKm, "km", 1)
                }
              />
              <ToolMetric icon={Timer} label="Orbital period" value={formatNullable(elements.periodSeconds, "s", 1)} />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Enter a valid, non-collinear state vector to restore the 3D orbit.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}

function VectorInputs({
  title,
  unit,
  prefix,
  values,
  setters,
}: {
  title: string;
  unit: string;
  prefix: string;
  values: [string, string, string];
  setters: [(value: string) => void, (value: string) => void, (value: string) => void];
}) {
  return (
    <section>
      <h2 className="text-foreground mb-4 text-base font-semibold">{title}</h2>
      <div className="grid grid-cols-3 gap-3">
        {(["x", "y", "z"] as const).map((axis, index) => (
          <ToolCanonicalNumberField
            key={axis}
            id={`${prefix}-${axis}`}
            label={axis.toUpperCase()}
            canonicalUnit={unit}
            value={values[index]}
            onValueChange={setters[index]}
          />
        ))}
      </div>
    </section>
  );
}

function formatNullable(value: number | null, unit: string, digits: number) {
  return value === null ? "Not finite" : `${value.toFixed(digits)} ${unit}`;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
