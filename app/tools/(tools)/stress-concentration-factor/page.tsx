"use client";

import { Activity, CircleDot, Gauge } from "lucide-react";
import { useState } from "react";

import {
  calculateStressConcentration,
  type StressConcentrationFeature,
} from "@packages/backend/tools/logic/stress-concentration-factor";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import { Separator } from "@packages/ui/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@packages/ui/components/ui/toggle-group";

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

function calculateStressState(values: {
  feature: StressConcentrationFeature;
  nominalStressMpa: string;
  radiusM: string;
  semiMajorAxisM: string;
  semiMinorAxisM: string;
}) {
  try {
    const nominalStress = Number.parseFloat(values.nominalStressMpa);
    const radius = Number.parseFloat(values.radiusM);
    const semiMajor = Number.parseFloat(values.semiMajorAxisM);
    const semiMinor = Number.parseFloat(values.semiMinorAxisM);
    if (Number.isNaN(nominalStress)) throw new Error("Enter a valid nominal stress.");
    return {
      result: calculateStressConcentration(
        values.feature === "circular-hole-wide-plate"
          ? { feature: values.feature, nominalStressMpa: nominalStress, radiusM: radius }
          : {
              feature: values.feature,
              nominalStressMpa: nominalStress,
              semiMajorAxisM: semiMajor,
              semiMinorAxisM: semiMinor,
            },
      ),
      error: null,
    };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate stress concentration.",
    };
  }
}

export default function StressConcentrationFactorPage() {
  const [feature, setFeature] = useState<StressConcentrationFeature>("circular-hole-wide-plate");
  const [nominalStressMpa, setNominalStressMpa] = useState("100");
  const [radiusM, setRadiusM] = useState("0.01");
  const [semiMajorAxisM, setSemiMajorAxisM] = useState("0.02");
  const [semiMinorAxisM, setSemiMinorAxisM] = useState("0.005");
  const { result, error } = calculateStressState({
    feature,
    nominalStressMpa,
    radiusM,
    semiMajorAxisM,
    semiMinorAxisM,
  });

  return (
    <ToolPage toolKey="stress-concentration-factor">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="stress-feature">Opening geometry</FieldLabel>
            <ToggleGroup
              aria-labelledby="stress-feature"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[feature]}
              onValueChange={(values) => values[0] && setFeature(values[0] as StressConcentrationFeature)}
            >
              <ToggleGroupItem value="circular-hole-wide-plate">Circular</ToggleGroupItem>
              <ToggleGroupItem value="elliptical-hole-wide-plate">Elliptical</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          <ToolNumberField
            id="stress-nominal"
            label="Nominal remote stress"
            unit="MPa"
            min="0.001"
            step="10"
            value={nominalStressMpa}
            onChange={(event) => setNominalStressMpa(event.target.value)}
          />
          {feature === "circular-hole-wide-plate" ? (
            <ToolNumberField
              id="stress-radius"
              label="Hole radius"
              unit="m"
              min="0.000001"
              step="0.001"
              value={radiusM}
              onChange={(event) => setRadiusM(event.target.value)}
            />
          ) : (
            <>
              <ToolNumberField
                id="stress-semi-major"
                label="Semi-major axis"
                unit="m"
                min="0.000001"
                step="0.001"
                value={semiMajorAxisM}
                onChange={(event) => setSemiMajorAxisM(event.target.value)}
              />
              <ToolNumberField
                id="stress-semi-minor"
                label="Semi-minor axis"
                unit="m"
                min="0.000001"
                step="0.001"
                value={semiMinorAxisM}
                onChange={(event) => setSemiMinorAxisM(event.target.value)}
              />
            </>
          )}
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Stress concentration result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Stress concentration"
              label={`Kt ${result.stressConcentrationFactor.toFixed(3)}`}
              description="The existing interactive wide-plate view shows how remote tension redistributes around the opening and creates a local peak."
            >
              <Visualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Stress concentration factor"
                value={result.stressConcentrationFactor.toFixed(3)}
                detail="Theoretical elastic multiplier"
              />
              <ToolMetric
                icon={Activity}
                label="Peak stress"
                value={`${result.peakStressMpa.toFixed(1)} MPa`}
                detail={`${result.stressIncreasePercent.toFixed(0)}% above nominal`}
              />
              <ToolMetric
                icon={CircleDot}
                label="Aspect ratio"
                value={(result.aspectRatio ?? 1).toFixed(2)}
                detail={
                  result.feature === "circular-hole-wide-plate" ? "Circular opening" : "Semi-major / semi-minor axis"
                }
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the stress-flow visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
