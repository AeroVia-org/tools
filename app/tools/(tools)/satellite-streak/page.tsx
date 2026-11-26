"use client";

import { Clock3, Focus, Ruler } from "lucide-react";

import { calculateSatelliteStreak } from "@packages/backend/tools/logic/satellite-streak";
import { Separator } from "@packages/ui/components/ui/separator";
import { NumericToolFields, useNumericToolForm } from "../../components/numeric-tool-form";
import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolOutput,
  ToolPage,
  ToolVisual,
} from "../../components/tool-page";
import SatelliteStreakVisualization from "./visualization";

const format = (value: number, digits = 3) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "angularRateDegS", label: "Angular rate", unit: "deg/s", defaultValue: "0.8" },
  { key: "exposureSeconds", label: "Exposure time", unit: "s", defaultValue: "2" },
  { key: "focalLengthMm", label: "Focal length", unit: "mm", metricUnit: "mm", imperialUnit: "mm", defaultValue: "50" },
  { key: "pixelPitchMicrometers", label: "Pixel pitch", unit: "um", defaultValue: "4.8" },
  { key: "maxStreakPixels", label: "Max streak", unit: "px", defaultValue: "20" },
];

export default function SatelliteStreakCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateSatelliteStreak({
        angularRateDegS: values.angularRateDegS,
        exposureSeconds: values.exposureSeconds,
        focalLengthMm: values.focalLengthMm,
        pixelPitchMicrometers: values.pixelPitchMicrometers,
        maxStreakPixels: values.maxStreakPixels,
      }),
  });

  return (
    <ToolPage toolKey="satellite-streak">
      <ToolConsole>
        <NumericToolFields toolKey="satellite-streak" fields={fields} />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="satellite-streak result">
        {result ? (
          <>
            <ToolVisual
              title="Detector streak footprint"
              label={`${format(result.streakLengthPixels, 1)} px`}
              description="Angular motion during the exposure maps through pixel scale into a trail on the sensor."
            >
              <SatelliteStreakVisualization result={result} />
            </ToolVisual>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Streak length"
                value={`${format(result.streakLengthPixels, 1)} px`}
                detail={`${format(result.streakLengthArcsec, 1)} arcsec`}
                icon={Ruler}
              />
              <ToolMetric
                label="Pixel scale"
                value={`${format(result.pixelScaleArcsecPerPixel)} arcsec/px`}
                detail="small-angle approximation"
                icon={Focus}
              />
              <ToolMetric
                label="Max exposure"
                value={`${format(result.maxExposureSeconds)} s`}
                detail={`${format(result.maxStreakPixels, 1)} px trail limit`}
                icon={Clock3}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the detector trail.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
