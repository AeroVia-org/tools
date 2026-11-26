"use client";

import { useToolUnits } from "../../components/use-tool-units";
import { ToolCanonicalNumberField } from "../../components/tool-canonical-number-field";
import { Camera, Expand, Eye } from "lucide-react";
import { useState } from "react";

import { calculateFieldOfView } from "@packages/backend/tools/logic/field-of-view";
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
function calculateFovState(values: {
  focalLengthMm: string;
  pixelPitchMicrometers: string;
  imageWidthPixels: string;
  imageHeightPixels: string;
  targetDistanceM: string;
}) {
  try {
    const parsed = {
      focalLengthMm: Number.parseFloat(values.focalLengthMm),
      pixelPitchMicrometers: Number.parseFloat(values.pixelPitchMicrometers),
      imageWidthPixels: Number.parseInt(values.imageWidthPixels, 10),
      imageHeightPixels: Number.parseInt(values.imageHeightPixels, 10),
      targetDistanceM: Number.parseFloat(values.targetDistanceM),
    };
    if (Object.values(parsed).some(Number.isNaN)) throw new Error("Enter valid camera and distance values.");
    return { result: calculateFieldOfView(parsed), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate field of view.",
    };
  }
}

export default function FieldOfViewCalculatorPage() {
  const displayUnits = useToolUnits();
  const [focalLengthMm, setFocalLengthMm] = useState("50");
  const [pixelPitchMicrometers, setPixelPitchMicrometers] = useState("6");
  const [imageWidthPixels, setImageWidthPixels] = useState("6000");
  const [imageHeightPixels, setImageHeightPixels] = useState("4000");
  const [targetDistanceM, setTargetDistanceM] = useState("1000");
  const { result, error } = calculateFovState({
    focalLengthMm,
    pixelPitchMicrometers,
    imageWidthPixels,
    imageHeightPixels,
    targetDistanceM,
  });
  return (
    <ToolPage toolKey="field-of-view">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="focal"
            label="Focal length"
            unit="mm"
            min="0.001"
            step="0.1"
            value={focalLengthMm}
            onChange={(event) => setFocalLengthMm(event.target.value)}
          />
          <ToolNumberField
            id="pitch"
            label="Pixel pitch"
            unit="µm"
            min="0.001"
            step="0.1"
            value={pixelPitchMicrometers}
            onChange={(event) => setPixelPitchMicrometers(event.target.value)}
          />
          <ToolNumberField
            id="width"
            label="Image width"
            unit="px"
            min="1"
            step="1"
            value={imageWidthPixels}
            onChange={(event) => setImageWidthPixels(event.target.value)}
          />
          <ToolNumberField
            id="height"
            label="Image height"
            unit="px"
            min="1"
            step="1"
            value={imageHeightPixels}
            onChange={(event) => setImageHeightPixels(event.target.value)}
          />
          <ToolCanonicalNumberField
            id="distance"
            label="Target distance"
            canonicalUnit="m"
            min="0.001"
            step="0.1"
            value={targetDistanceM}
            onValueChange={setTargetDistanceM}
          />
        </FieldGroup>
        <ToolError message={error} />
        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                icon={Eye}
                label="Horizontal FOV"
                value={`${format(result.horizontalFovDeg, 2)} deg`}
                detail={`Vertical ${format(result.verticalFovDeg, 2)} deg`}
              />
              <ToolMetric
                icon={Expand}
                label="Footprint"
                value={`${displayUnits.format(result.footprintWidthM, "m", 1)} × ${displayUnits.format(result.footprintHeightM, "m", 1)}`}
                detail="At target distance"
              />
              <ToolMetric
                icon={Camera}
                label="Sensor diagonal"
                value={`${displayUnits.format(result.sensorDiagonalMm, "mm", 2)}`}
                detail={`Diagonal FOV ${format(result.diagonalFovDeg, 2)} deg`}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>
      <ToolOutput aria-label="field-of-view result">
        {result ? (
          <ToolVisual
            title="Optical cone and target-plane footprint"
            label={`${format(result.horizontalFovDeg, 1)}° × ${format(result.verticalFovDeg, 1)}°`}
            description="Sensor size and focal length set the angular field of view, which projects to a footprint at range."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the optical footprint.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
