"use client";

import { CircleDot, Gauge, Layers3, Scale, ShieldCheck, Sigma } from "lucide-react";
import { useState } from "react";

import {
  type FastenerJointMode,
  calculateFastenerShearBearing,
} from "@packages/backend/tools/logic/fastener-shear-bearing";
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
function calculateFastenerState(values: {
  jointMode: FastenerJointMode;
  appliedLoadN: string;
  fastenerCount: string;
  fastenerDiameterM: string;
  plateThicknessM: string;
  shearAllowableMpa: string;
  bearingAllowableMpa: string;
}) {
  try {
    const parsed = {
      jointMode: values.jointMode,
      appliedLoadN: Number.parseFloat(values.appliedLoadN),
      fastenerCount: Number.parseFloat(values.fastenerCount),
      fastenerDiameterM: Number.parseFloat(values.fastenerDiameterM),
      plateThicknessM: Number.parseFloat(values.plateThicknessM),
      shearAllowableMpa: Number.parseFloat(values.shearAllowableMpa),
      bearingAllowableMpa: Number.parseFloat(values.bearingAllowableMpa),
    };
    if (Object.values(parsed).some((value) => typeof value === "number" && Number.isNaN(value)))
      throw new Error("Enter valid load, fastener geometry, plate thickness, and allowable values.");
    return { result: calculateFastenerShearBearing(parsed), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate fastener margins.",
    };
  }
}

export default function FastenerShearBearingPage() {
  const [jointMode, setJointMode] = useState<FastenerJointMode>("single-shear");
  const [appliedLoadN, setAppliedLoadN] = useState("12000");
  const [fastenerCount, setFastenerCount] = useState("4");
  const [fastenerDiameterM, setFastenerDiameterM] = useState("0.00635");
  const [plateThicknessM, setPlateThicknessM] = useState("0.0032");
  const [shearAllowableMpa, setShearAllowableMpa] = useState("240");
  const [bearingAllowableMpa, setBearingAllowableMpa] = useState("420");
  const { result, error } = calculateFastenerState({
    jointMode,
    appliedLoadN,
    fastenerCount,
    fastenerDiameterM,
    plateThicknessM,
    shearAllowableMpa,
    bearingAllowableMpa,
  });

  return (
    <ToolPage toolKey="fastener-shear-bearing">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="joint-mode">Joint mode</FieldLabel>
            <ToggleGroup
              aria-labelledby="joint-mode"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[jointMode]}
              onValueChange={(values) => values[0] && setJointMode(values[0] as FastenerJointMode)}
            >
              <ToggleGroupItem value="single-shear">Single shear</ToggleGroupItem>
              <ToggleGroupItem value="double-shear">Double shear</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          <ToolNumberField
            id="applied-load"
            label="Applied joint load"
            unit="N"
            min="0.001"
            step="100"
            value={appliedLoadN}
            onChange={(event) => setAppliedLoadN(event.target.value)}
          />
          <ToolNumberField
            id="fastener-count"
            label="Fastener count"
            min="1"
            step="1"
            value={fastenerCount}
            onChange={(event) => setFastenerCount(event.target.value)}
          />
          <ToolNumberField
            id="diameter"
            label="Fastener diameter"
            unit="m"
            min="0.0001"
            step="0.0001"
            value={fastenerDiameterM}
            onChange={(event) => setFastenerDiameterM(event.target.value)}
          />
          <ToolNumberField
            id="thickness"
            label="Plate thickness"
            unit="m"
            min="0.0001"
            step="0.0001"
            value={plateThicknessM}
            onChange={(event) => setPlateThicknessM(event.target.value)}
          />
          <ToolNumberField
            id="shear-allowable"
            label="Shear allowable"
            unit="MPa"
            min="0.001"
            step="10"
            value={shearAllowableMpa}
            onChange={(event) => setShearAllowableMpa(event.target.value)}
          />
          <ToolNumberField
            id="bearing-allowable"
            label="Bearing allowable"
            unit="MPa"
            min="0.001"
            step="10"
            value={bearingAllowableMpa}
            onChange={(event) => setBearingAllowableMpa(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Controlling mode"
                value={<span className="capitalize">{result.controllingMode}</span>}
                icon={ShieldCheck}
              />
              <ToolMetric label="Margin of safety" value={format(result.controllingMarginOfSafety, 3)} icon={Gauge} />
              <ToolMetric label="Utilization" value={`${format(result.utilization * 100, 1)}%`} icon={Sigma} />
              <ToolMetric
                label="Shear MS"
                value={format(result.shearMarginOfSafety, 3)}
                detail={`FOS ${format(result.shearFactorOfSafety, 3)}`}
                icon={Scale}
              />
              <ToolMetric
                label="Bearing MS"
                value={format(result.bearingMarginOfSafety, 3)}
                detail={`FOS ${format(result.bearingFactorOfSafety, 3)}`}
                icon={CircleDot}
              />
              <ToolMetric
                label="Shear planes"
                value={result.shearPlanesPerFastener}
                detail="per fastener"
                icon={Layers3}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>
      <ToolOutput aria-label="fastener-shear-bearing result">
        {result ? (
          <ToolVisual
            title="Joint load path and margins"
            label={`${format(result.utilization * 100, 1)}% utilized`}
            description="The existing joint diagram follows load through the fastener group and compares shear and bearing stresses with their allowables."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the joint margins.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
