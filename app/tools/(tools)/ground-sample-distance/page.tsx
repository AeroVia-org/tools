"use client";

import { useToolUnits } from "../../components/use-tool-units";
import { ToolCanonicalNumberField } from "../../components/tool-canonical-number-field";
import { Camera, Expand, Image } from "lucide-react";
import { useState } from "react";

import { calculateGroundSampleDistance } from "@packages/backend/tools/logic/ground-sample-distance";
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
function calculateGsdState(values: {
  altitudeM: string;
  focalLengthMm: string;
  pixelPitchMicrometers: string;
  imageWidthPixels: string;
  imageHeightPixels: string;
}) {
  try {
    const parsed = {
      altitudeM: Number.parseFloat(values.altitudeM),
      focalLengthMm: Number.parseFloat(values.focalLengthMm),
      pixelPitchMicrometers: Number.parseFloat(values.pixelPitchMicrometers),
      imageWidthPixels: Number.parseInt(values.imageWidthPixels, 10),
      imageHeightPixels: Number.parseInt(values.imageHeightPixels, 10),
    };
    if (Object.values(parsed).some(Number.isNaN)) throw new Error("Enter valid camera and altitude values.");
    return { result: calculateGroundSampleDistance(parsed), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate ground sample distance.",
    };
  }
}

export default function GroundSampleDistanceCalculatorPage() {
  const displayUnits = useToolUnits();
  const [altitudeM, setAltitudeM] = useState("120");
  const [focalLengthMm, setFocalLengthMm] = useState("24");
  const [pixelPitchMicrometers, setPixelPitchMicrometers] = useState("2.4");
  const [imageWidthPixels, setImageWidthPixels] = useState("6000");
  const [imageHeightPixels, setImageHeightPixels] = useState("4000");
  const { result, error } = calculateGsdState({
    altitudeM,
    focalLengthMm,
    pixelPitchMicrometers,
    imageWidthPixels,
    imageHeightPixels,
  });
  return (
    <ToolPage toolKey="ground-sample-distance">
      <ToolConsole>
        <FieldGroup>
          <ToolCanonicalNumberField
            id="altitude"
            label="Altitude AGL"
            canonicalUnit="m"
            min="0.001"
            step="1"
            value={altitudeM}
            onValueChange={setAltitudeM}
          />
          <ToolNumberField
            id="focal"
            label="Focal length"
            unit="mm"
            min="0.001"
            step="1"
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
        </FieldGroup>
        <ToolError message={error} />
        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                icon={Camera}
                label="GSD"
                value={displayUnits.format(result.gsdCmPerPixel, "cm/px", 2)}
                detail={displayUnits.format(result.gsdMPerPixel, "m/px", 4)}
              />
              <ToolMetric
                icon={Expand}
                label="Footprint"
                value={`${displayUnits.format(result.footprintWidthM, "m", 1)} × ${displayUnits.format(result.footprintHeightM, "m", 1)}`}
                detail={`${format(result.footprintAreaHectares, 3)} hectares`}
              />
              <ToolMetric
                icon={Image}
                label="Image size"
                value={`${result.imageWidthPixels} × ${result.imageHeightPixels}`}
                detail="pixels"
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>
      <ToolOutput aria-label="ground-sample-distance result">
        {result ? (
          <ToolVisual
            title="Ground pixel and image footprint"
            label={displayUnits.format(result.gsdCmPerPixel, "cm/px", 2)}
            description="Altitude, focal length, and pixel pitch set the nadir ground sample distance and image footprint."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the imaging footprint.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
