"use client";

import { CircleDot, Crosshair, Orbit, RotateCw } from "lucide-react";
import { useState } from "react";

import { solveEllipticKepler } from "@packages/backend/tools/logic/keplers-equation-solver";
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

function calculateKeplerState(values: { eccentricity: string; meanAnomalyDeg: string }) {
  try {
    const eccentricity = Number.parseFloat(values.eccentricity);
    const meanAnomalyDeg = Number.parseFloat(values.meanAnomalyDeg);

    if (Number.isNaN(eccentricity) || Number.isNaN(meanAnomalyDeg)) {
      throw new Error("Enter a valid eccentricity and mean anomaly.");
    }

    return { result: solveEllipticKepler({ eccentricity, meanAnomalyDeg }), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to solve Kepler's equation.",
    };
  }
}

export default function KeplersEquationSolverPage() {
  const [eccentricity, setEccentricity] = useState("0.1");
  const [meanAnomalyDeg, setMeanAnomalyDeg] = useState("60");

  const { result, error } = calculateKeplerState({ eccentricity, meanAnomalyDeg });

  return (
    <ToolPage toolKey="keplers-equation-solver">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="eccentricity"
            label="Eccentricity"
            min="0"
            max="0.999"
            step="0.001"
            value={eccentricity}
            onChange={(event) => setEccentricity(event.target.value)}
          />
          <ToolNumberField
            id="mean-anomaly"
            label="Mean anomaly"
            unit="deg"
            step="0.1"
            value={meanAnomalyDeg}
            onChange={(event) => setMeanAnomalyDeg(event.target.value)}
          />
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Eccentric anomaly"
                value={`${format(result.eccentricAnomalyDeg, 3)} deg`}
                detail={`${format(result.eccentricAnomalyRad, 6)} rad`}
                icon={RotateCw}
              />
              <ToolMetric
                label="True anomaly"
                value={`${format(result.trueAnomalyDeg, 3)} deg`}
                detail={`${format(result.trueAnomalyRad, 6)} rad`}
                icon={Crosshair}
              />
              <ToolMetric
                label="Radius ratio"
                value={`${format(result.radiusOverSemiMajorAxis, 5)} a`}
                detail="instantaneous radius"
                icon={Orbit}
              />
              <ToolMetric
                label="Residual"
                value={result.residualRad.toExponential(1)}
                detail={`${result.iterations} Newton iterations`}
                icon={CircleDot}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="keplers-equation-solver result">
        {result ? (
          <ToolVisual
            title="Mean, eccentric, and true anomaly"
            label={`e ${format(result.eccentricity, 3)}`}
            description="The auxiliary circle connects uniform mean anomaly to the spacecraft's true orbital position."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the anomaly geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
