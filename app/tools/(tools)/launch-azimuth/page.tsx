"use client";

import { Compass, Gauge, Route } from "lucide-react";

import { calculateLaunchAzimuthCalculator } from "@packages/backend/tools/logic/launch-azimuth";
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
import LaunchAzimuthCalculatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const formatMaybe = (value: number | null) => (value === null ? "not reachable" : `${format(value)} deg`);

const inputs = [
  { key: "launchLatitudeDeg", label: "Launch latitude", unit: "deg", defaultValue: "28.5" },
  { key: "targetInclinationDeg", label: "Target inclination", unit: "deg", defaultValue: "51.6" },
];

export default function LaunchAzimuthCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateLaunchAzimuthCalculator({
        launchLatitudeDeg: values.launchLatitudeDeg,
        targetInclinationDeg: values.targetInclinationDeg,
      }),
  });

  return (
    <ToolPage toolKey="launch-azimuth">
      <ToolConsole>
        <NumericToolFields toolKey="launch-azimuth" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="East-relative azimuth"
                value={formatMaybe(result.launchAzimuthDeg)}
                detail={result.isReachable ? "northward branch from due east" : "target is below site latitude"}
                icon={Compass}
              />
              <ToolMetric
                label="Southward branch"
                value={formatMaybe(result.retrogradeAzimuthDeg)}
                detail={result.isReachable ? "paired descending-track branch" : "not directly reachable"}
                icon={Route}
              />
              <ToolMetric
                label="Minimum inclination"
                value={`${format(result.minimumInclinationDeg)} deg`}
                detail="direct-launch floor"
                icon={Gauge}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="launch-azimuth result">
        {result ? (
          <ToolVisual
            title="Latitude and launch plane"
            label={
              result.isReachable ? `${format(result.launchAzimuthDeg ?? 0)} deg from east` : "below latitude floor"
            }
            description="The launch-site latitude sets the minimum direct inclination; azimuth selects the northward or southward branch."
          >
            <LaunchAzimuthCalculatorVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the launch-plane geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
