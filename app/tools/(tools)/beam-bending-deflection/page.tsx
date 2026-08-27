"use client";

import { ArrowDownToLine, ChartSpline, Scale } from "lucide-react";
import { useState } from "react";

import {
  type BeamLoadCase,
  calculateBeamBendingDeflection,
} from "@packages/backend/tools/logic/beam-bending-deflection";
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

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateBeamState(values: {
  loadCase: BeamLoadCase;
  elasticModulusGpa: string;
  areaMomentOfInertiaM4: string;
  spanM: string;
  pointLoadN: string;
  uniformLoadNPerM: string;
}) {
  try {
    const elasticModulusGpa = Number.parseFloat(values.elasticModulusGpa);
    const areaMomentOfInertiaM4 = Number.parseFloat(values.areaMomentOfInertiaM4);
    const spanM = Number.parseFloat(values.spanM);

    if ([elasticModulusGpa, areaMomentOfInertiaM4, spanM].some(Number.isNaN)) {
      throw new Error("Enter valid material stiffness, section inertia, and span values.");
    }

    const input =
      values.loadCase === "center-point-load"
        ? {
            loadCase: values.loadCase,
            elasticModulusGpa,
            areaMomentOfInertiaM4,
            spanM,
            pointLoadN: Number.parseFloat(values.pointLoadN),
          }
        : {
            loadCase: values.loadCase,
            elasticModulusGpa,
            areaMomentOfInertiaM4,
            spanM,
            uniformLoadNPerM: Number.parseFloat(values.uniformLoadNPerM),
          };

    return { result: calculateBeamBendingDeflection(input), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate beam response.",
    };
  }
}

export default function BeamBendingDeflectionPage() {
  const [loadCase, setLoadCase] = useState<BeamLoadCase>("center-point-load");
  const [elasticModulusGpa, setElasticModulusGpa] = useState("200");
  const [areaMomentOfInertiaM4, setAreaMomentOfInertiaM4] = useState("0.000001");
  const [spanM, setSpanM] = useState("2");
  const [pointLoadN, setPointLoadN] = useState("1000");
  const [uniformLoadNPerM, setUniformLoadNPerM] = useState("500");

  const { result, error } = calculateBeamState({
    loadCase,
    elasticModulusGpa,
    areaMomentOfInertiaM4,
    spanM,
    pointLoadN,
    uniformLoadNPerM,
  });

  return (
    <ToolPage toolKey="beam-bending-deflection">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="beam-load-case">Load case</FieldLabel>
            <ToggleGroup
              aria-labelledby="beam-load-case"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[loadCase]}
              onValueChange={(values) => values[0] && setLoadCase(values[0] as BeamLoadCase)}
            >
              <ToggleGroupItem value="center-point-load">Center point load</ToggleGroupItem>
              <ToggleGroupItem value="uniform-load">Uniform load</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          <ToolNumberField
            id="elastic-modulus"
            label="Elastic modulus"
            unit="GPa"
            min="0.001"
            step="1"
            value={elasticModulusGpa}
            onChange={(event) => setElasticModulusGpa(event.target.value)}
          />
          <ToolNumberField
            id="inertia"
            label="Area moment of inertia"
            unit="m⁴"
            min="1e-12"
            step="0.000001"
            value={areaMomentOfInertiaM4}
            onChange={(event) => setAreaMomentOfInertiaM4(event.target.value)}
          />
          <ToolNumberField
            id="span"
            label="Span"
            unit="m"
            min="0.001"
            step="0.1"
            value={spanM}
            onChange={(event) => setSpanM(event.target.value)}
          />
          {loadCase === "center-point-load" ? (
            <ToolNumberField
              id="point-load"
              label="Point load"
              unit="N"
              min="0.001"
              step="100"
              value={pointLoadN}
              onChange={(event) => setPointLoadN(event.target.value)}
            />
          ) : (
            <ToolNumberField
              id="uniform-load"
              label="Uniform load"
              unit="N/m"
              min="0.001"
              step="100"
              value={uniformLoadNPerM}
              onChange={(event) => setUniformLoadNPerM(event.target.value)}
            />
          )}
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Maximum deflection"
                value={`${format(result.maxDeflectionMm, 3)} mm`}
                detail={`${format(result.maxDeflectionM, 6)} m`}
                icon={ArrowDownToLine}
              />
              <ToolMetric
                label="Peak moment"
                value={`${format(result.maxMomentNm / 1000, 3)} kN·m`}
                icon={ChartSpline}
              />
              <ToolMetric label="Peak shear" value={`${format(result.maxShearN / 1000, 3)} kN`} icon={Scale} />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="beam-bending-deflection result">
        {result ? (
          <ToolVisual
            title="Beam response"
            label={loadCase === "center-point-load" ? "Center point load" : "Uniform load"}
            description="The load diagram and charts show reactions, internal shear, bending moment, and deflection along the span."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the beam response.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
