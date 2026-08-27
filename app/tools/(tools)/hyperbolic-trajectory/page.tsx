"use client";

import { Gauge, Orbit, Rocket, Route } from "lucide-react";
import { useState } from "react";

import { calculateEscapeVelocity, calculateHyperbolicFlyby } from "@packages/backend/tools/logic/hyperbolic-trajectory";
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
import { HyperbolicTrajectoryVisualization } from "./visualization";

function calculateTrajectoryState(values: { mu: string; periapsisRadius: string; vinf: string }) {
  try {
    const parsed = {
      gravitationalParameterKm3S2: Number.parseFloat(values.mu),
      periapsisRadiusKm: Number.parseFloat(values.periapsisRadius),
      hyperbolicExcessVelocityKms: Number.parseFloat(values.vinf),
    };

    if (Object.values(parsed).some(Number.isNaN)) {
      throw new Error("Please enter valid numbers for mu, periapsis radius, and v-infinity.");
    }

    return {
      flyby: calculateHyperbolicFlyby(parsed),
      escape: calculateEscapeVelocity({
        gravitationalParameterKm3S2: parsed.gravitationalParameterKm3S2,
        radiusKm: parsed.periapsisRadiusKm,
      }),
      error: null,
    };
  } catch (caughtError) {
    return {
      flyby: null,
      escape: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate trajectory.",
    };
  }
}

export default function HyperbolicTrajectoryCalculatorPage() {
  const [mu, setMu] = useState("398600.4418");
  const [periapsisRadius, setPeriapsisRadius] = useState("6678");
  const [vinf, setVinf] = useState("3.2");

  const { flyby, escape, error } = calculateTrajectoryState({ mu, periapsisRadius, vinf });

  return (
    <ToolPage toolKey="hyperbolic-trajectory">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="mu"
            label="Gravitational parameter"
            unit="km³/s²"
            value={mu}
            onChange={(event) => setMu(event.target.value)}
          />
          <ToolNumberField
            id="rp"
            label="Periapsis radius"
            unit="km"
            value={periapsisRadius}
            onChange={(event) => setPeriapsisRadius(event.target.value)}
          />
          <ToolNumberField
            id="vinf"
            label="Hyperbolic excess velocity"
            unit="km/s"
            step="0.1"
            value={vinf}
            onChange={(event) => setVinf(event.target.value)}
          />
        </FieldGroup>

        <ToolError message={error} />

        {flyby && escape && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="C3"
                value={`${flyby.c3Km2S2.toFixed(2)} km²/s²`}
                detail={`V∞ ${flyby.hyperbolicExcessVelocityKms.toFixed(2)} km/s`}
                icon={Rocket}
              />
              <ToolMetric
                label="Periapsis speed"
                value={`${flyby.periapsisVelocityKms.toFixed(3)} km/s`}
                detail={`escape ${escape.escapeVelocityKms.toFixed(3)} km/s`}
                icon={Gauge}
              />
              <ToolMetric
                label="Turn angle"
                value={`${flyby.turnAngleDeg.toFixed(2)}°`}
                detail={`e = ${flyby.eccentricity.toFixed(4)}`}
                icon={Route}
              />
              <ToolMetric
                label="Impact parameter"
                value={`${flyby.impactParameterKm.toFixed(0)} km`}
                detail={`a = ${flyby.semiMajorAxisKm.toFixed(0)} km`}
                icon={Orbit}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="hyperbolic-trajectory result">
        {flyby ? (
          <ToolVisual
            title="Hyperbolic flyby geometry"
            label={`C3 ${flyby.c3Km2S2.toFixed(2)} km²/s²`}
            description="Positive orbital energy produces a nonzero excess velocity and limits the achievable turn angle."
          >
            <HyperbolicTrajectoryVisualization flyby={flyby} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the hyperbolic trajectory.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
