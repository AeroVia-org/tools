"use client";

import { Gauge, MoveRight, Timer } from "lucide-react";

import { calculateAircraftTracking } from "@packages/backend/tools/logic/aircraft-tracking-rate";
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
import AircraftTrackingVisualization from "./visualization";

const format = (value: number, digits = 3) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const formatExposure = (seconds: number | null) => {
  if (seconds === null) return "No motion limit";
  if (seconds >= 1) return `${format(seconds, 2)} s`;
  return `${format(seconds * 1000, 1)} ms`;
};

const inputs = [
  {
    key: "targetSpeedMps",
    label: "Target speed",
    unit: "m/s",
    defaultValue: "140",
    unitOptions: [
      { value: "m/s", label: "m/s" },
      { value: "kt", label: "kt" },
    ],
  },
  {
    key: "rangeM",
    label: "Range",
    unit: "m",
    defaultValue: "1000",
    metricUnit: "km",
    imperialUnit: "nmi",
    unitOptions: [
      { value: "m", label: "m" },
      { value: "km", label: "km" },
      { value: "nmi", label: "nmi" },
      { value: "mi", label: "mi" },
    ],
    convertValue: (value: number, unit: string) =>
      unit === "km" ? value * 1000 : unit === "nmi" ? value * 1852 : unit === "mi" ? value * 1609.344 : value,
    convertDefaultValue: (value: number, unit: string) =>
      unit === "km" ? value / 1000 : unit === "nmi" ? value / 1852 : unit === "mi" ? value / 1609.344 : value,
  },
  { key: "crossingAngleDeg", label: "Crossing angle", unit: "deg", defaultValue: "90" },
  { key: "maxBlurDeg", label: "Maximum blur angle", unit: "deg", defaultValue: "0.05" },
];

export default function AircraftTrackingCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateAircraftTracking({
        targetSpeedMps: values.targetSpeedMps,
        rangeM: values.rangeM,
        crossingAngleDeg: values.crossingAngleDeg,
        maxBlurDeg: values.maxBlurDeg,
      }),
  });

  return (
    <ToolPage toolKey="aircraft-tracking-rate">
      <ToolConsole>
        <NumericToolFields toolKey="aircraft-tracking-rate" fields={fields} columns="one" />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="aircraft-tracking-rate result">
        {result ? (
          <>
            <ToolVisual
              title="Line-of-sight tracking"
              label={`${format(result.angularRateDegS, 3)} deg/s`}
              description="Transverse motion across the camera line of sight sets the required panning rate and exposure limit."
            >
              <AircraftTrackingVisualization result={result} />
            </ToolVisual>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Angular rate"
                value={`${format(result.angularRateDegS, 3)} deg/s`}
                detail={`${format(result.angularRateRadS, 5)} rad/s`}
                icon={Gauge}
              />
              <ToolMetric
                label="Maximum exposure"
                value={formatExposure(result.maxExposureSeconds)}
                detail={
                  result.maxExposureSeconds === null
                    ? "zero transverse line-of-sight rate"
                    : `${format(result.maxBlurDeg, 3)} deg blur limit`
                }
                icon={Timer}
              />
              <ToolMetric
                label="Transverse speed"
                value={`${format(result.transverseSpeedMps, 2)} m/s`}
                detail="line-of-sight component"
                icon={MoveRight}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the tracking geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
