"use client";

import { useToolUnits } from "../../components/use-tool-units";
import { ToolCanonicalNumberField } from "../../components/tool-canonical-number-field";
import { ArrowDownToLine, Ratio, Ruler } from "lucide-react";
import { useState } from "react";

import { calculateEulerBuckling } from "@packages/backend/tools/logic/column-buckling";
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
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateBucklingState(values: {
  elasticModulusGpa: string;
  areaMomentOfInertiaM4: string;
  unsupportedLengthM: string;
  effectiveLengthFactor: string;
  axialLoadKn: string;
}) {
  try {
    const parsed = {
      elasticModulusGpa: Number.parseFloat(values.elasticModulusGpa),
      areaMomentOfInertiaM4: Number.parseFloat(values.areaMomentOfInertiaM4),
      unsupportedLengthM: Number.parseFloat(values.unsupportedLengthM),
      effectiveLengthFactor: Number.parseFloat(values.effectiveLengthFactor),
      axialLoadKn: Number.parseFloat(values.axialLoadKn),
    };
    if (Object.values(parsed).some(Number.isNaN))
      throw new Error("Enter valid material, geometry, length, K-factor, and load values.");
    return { result: calculateEulerBuckling(parsed), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate Euler buckling load.",
    };
  }
}

export default function ColumnBucklingCalculatorPage() {
  const displayUnits = useToolUnits();
  const [elasticModulusGpa, setElasticModulusGpa] = useState("200");
  const [areaMomentOfInertiaM4, setAreaMomentOfInertiaM4] = useState("0.000008");
  const [unsupportedLengthM, setUnsupportedLengthM] = useState("3");
  const [effectiveLengthFactor, setEffectiveLengthFactor] = useState("1");
  const [axialLoadKn, setAxialLoadKn] = useState("500");
  const { result, error } = calculateBucklingState({
    elasticModulusGpa,
    areaMomentOfInertiaM4,
    unsupportedLengthM,
    effectiveLengthFactor,
    axialLoadKn,
  });

  return (
    <ToolPage toolKey="column-buckling">
      <ToolConsole>
        <FieldGroup>
          <ToolCanonicalNumberField
            id="elastic-modulus"
            label="Elastic modulus"
            canonicalUnit="GPa"
            min="0.001"
            step="1"
            value={elasticModulusGpa}
            onValueChange={setElasticModulusGpa}
          />
          <ToolCanonicalNumberField
            id="inertia"
            label="Area moment of inertia"
            canonicalUnit="m⁴"
            min="1e-12"
            step="0.000001"
            value={areaMomentOfInertiaM4}
            onValueChange={setAreaMomentOfInertiaM4}
          />
          <ToolCanonicalNumberField
            id="length"
            label="Unsupported length"
            canonicalUnit="m"
            min="0.001"
            step="0.1"
            value={unsupportedLengthM}
            onValueChange={setUnsupportedLengthM}
          />
          <ToolNumberField
            id="k-factor"
            label="Effective length factor"
            min="0.1"
            max="3"
            step="0.05"
            value={effectiveLengthFactor}
            onChange={(event) => setEffectiveLengthFactor(event.target.value)}
          />
          <ToolCanonicalNumberField
            id="axial-load"
            label="Applied axial compression"
            canonicalUnit="kN"
            min="0.001"
            step="10"
            value={axialLoadKn}
            onValueChange={setAxialLoadKn}
          />
        </FieldGroup>
        <ToolError message={error} />
        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Euler critical load"
                value={`${displayUnits.format(result.criticalLoadKn, "kN", 1)}`}
                icon={ArrowDownToLine}
              />
              <ToolMetric
                label="Effective length"
                value={`${displayUnits.format(result.effectiveLengthM, "m", 2)}`}
                detail={`K = ${format(result.effectiveLengthFactor, 2)}`}
                icon={Ruler}
              />
              <ToolMetric
                label="Load ratio"
                value={format(result.loadRatio, 3)}
                detail="Applied load / Pcr"
                icon={Ratio}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>
      <ToolOutput aria-label="column-buckling result">
        {result ? (
          <ToolVisual
            title="Elastic mode shape"
            label={`K ${format(result.effectiveLengthFactor, 2)}`}
            description="Effective length sets the Euler buckling load and the idealized deflected shape."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the buckling mode.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
