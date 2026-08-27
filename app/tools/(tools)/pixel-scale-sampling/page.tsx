"use client";

import { Focus, Grid3X3, Scan } from "lucide-react";
import { useState } from "react";

import { calculatePixelScaleSampling } from "@packages/backend/tools/logic/pixel-scale-sampling";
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

function calculateSampling(pixelPitchMicrometers: string, focalLengthMm: string, seeingFwhmArcsec: string) {
  try {
    const pitch = Number.parseFloat(pixelPitchMicrometers);
    const focal = Number.parseFloat(focalLengthMm);
    const seeing = Number.parseFloat(seeingFwhmArcsec);
    if ([pitch, focal, seeing].some(Number.isNaN)) {
      throw new Error("Enter valid pixel pitch, focal length, and seeing values.");
    }
    return {
      result: calculatePixelScaleSampling({
        pixelPitchMicrometers: pitch,
        focalLengthMm: focal,
        seeingFwhmArcsec: seeing,
      }),
      error: null,
    };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate pixel scale.",
    };
  }
}

export default function PixelScaleSamplingPage() {
  const [pixelPitchMicrometers, setPixelPitchMicrometers] = useState("4.8");
  const [focalLengthMm, setFocalLengthMm] = useState("800");
  const [seeingFwhmArcsec, setSeeingFwhmArcsec] = useState("2.5");

  const { result, error } = calculateSampling(pixelPitchMicrometers, focalLengthMm, seeingFwhmArcsec);

  return (
    <ToolPage toolKey="pixel-scale-sampling">
      <ToolConsole>
        <div className="grid gap-4">
          <ToolNumberField
            id="pixel-scale-pitch"
            label="Pixel pitch"
            unit="µm"
            min="0.001"
            step="0.1"
            value={pixelPitchMicrometers}
            onChange={(event) => setPixelPitchMicrometers(event.target.value)}
          />
          <ToolNumberField
            id="pixel-scale-focal-length"
            label="Focal length"
            unit="mm"
            min="0.001"
            step="0.1"
            value={focalLengthMm}
            onChange={(event) => setFocalLengthMm(event.target.value)}
          />
          <ToolNumberField
            id="pixel-scale-seeing"
            label="Seeing FWHM"
            unit="arcsec"
            min="0.001"
            step="0.1"
            value={seeingFwhmArcsec}
            onChange={(event) => setSeeingFwhmArcsec(event.target.value)}
          />
        </div>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Pixel scale"
                value={`${format(result.pixelScaleArcsecPerPixel, 3)} arcsec/px`}
                icon={Grid3X3}
              />
              <ToolMetric
                label="Sampling"
                value={`${format(result.samplingPixelsPerFwhm)} px`}
                detail={result.samplingClass.replace("-", " ")}
                icon={Scan}
              />
              <ToolMetric
                label="Nyquist focal length"
                value={`${format(result.nyquistFocalLengthMm, 0)} mm`}
                detail={`${format(result.nyquistPixelScaleArcsecPerPixel)} arcsec/px target`}
                icon={Focus}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="pixel-scale-sampling result">
        {result ? (
          <ToolVisual
            title="Detector sampling geometry"
            label={`${format(result.samplingPixelsPerFwhm)} px/FWHM`}
            description="The seeing blur footprint is drawn over the detector grid at the current sampling ratio."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the detector sampling geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
