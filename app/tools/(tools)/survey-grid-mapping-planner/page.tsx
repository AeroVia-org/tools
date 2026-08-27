"use client";

import { Camera, Images, Map, Route } from "lucide-react";
import { useState } from "react";

import { planSurveyGridMapping } from "@packages/backend/tools/logic/survey-grid-mapping-planner";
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
import SurveyGridMappingVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateSurveyState(values: Record<string, string>) {
  try {
    const parsed = {
      areaLengthM: Number.parseFloat(values.areaLengthM),
      areaWidthM: Number.parseFloat(values.areaWidthM),
      altitudeM: Number.parseFloat(values.altitudeM),
      sensorWidthMm: Number.parseFloat(values.sensorWidthMm),
      sensorHeightMm: Number.parseFloat(values.sensorHeightMm),
      focalLengthMm: Number.parseFloat(values.focalLengthMm),
      sideOverlapPercent: Number.parseFloat(values.sideOverlapPercent),
      frontOverlapPercent: Number.parseFloat(values.frontOverlapPercent),
      groundSpeedMps: Number.parseFloat(values.groundSpeedMps),
      turnaroundAllowancePercent: Number.parseFloat(values.turnaroundAllowancePercent),
    };
    if (Object.values(parsed).some(Number.isNaN)) throw new Error("Enter valid numeric survey inputs.");
    return { result: planSurveyGridMapping(parsed), error: null };
  } catch (error) {
    return { result: null, error: error instanceof Error ? error.message : "Unable to plan the survey grid." };
  }
}

export default function SurveyGridMappingPlannerPage() {
  const [areaLengthM, setAreaLengthM] = useState("500");
  const [areaWidthM, setAreaWidthM] = useState("300");
  const [altitudeM, setAltitudeM] = useState("120");
  const [sensorWidthMm, setSensorWidthMm] = useState("13.2");
  const [sensorHeightMm, setSensorHeightMm] = useState("8.8");
  const [focalLengthMm, setFocalLengthMm] = useState("8.8");
  const [sideOverlapPercent, setSideOverlapPercent] = useState("70");
  const [frontOverlapPercent, setFrontOverlapPercent] = useState("80");
  const [groundSpeedMps, setGroundSpeedMps] = useState("8");
  const [turnaroundAllowancePercent, setTurnaroundAllowancePercent] = useState("15");
  const { result, error } = calculateSurveyState({
    areaLengthM,
    areaWidthM,
    altitudeM,
    sensorWidthMm,
    sensorHeightMm,
    focalLengthMm,
    sideOverlapPercent,
    frontOverlapPercent,
    groundSpeedMps,
    turnaroundAllowancePercent,
  });

  return (
    <ToolPage toolKey="survey-grid-mapping-planner">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="survey-length"
            label="Area length"
            unit="m"
            value={areaLengthM}
            onChange={(event) => setAreaLengthM(event.target.value)}
          />
          <ToolNumberField
            id="survey-width"
            label="Area width"
            unit="m"
            value={areaWidthM}
            onChange={(event) => setAreaWidthM(event.target.value)}
          />
          <ToolNumberField
            id="survey-altitude"
            label="Altitude AGL"
            unit="m"
            value={altitudeM}
            onChange={(event) => setAltitudeM(event.target.value)}
          />
          <ToolNumberField
            id="survey-sensor-width"
            label="Sensor width"
            unit="mm"
            value={sensorWidthMm}
            onChange={(event) => setSensorWidthMm(event.target.value)}
          />
          <ToolNumberField
            id="survey-sensor-height"
            label="Sensor height"
            unit="mm"
            value={sensorHeightMm}
            onChange={(event) => setSensorHeightMm(event.target.value)}
          />
          <ToolNumberField
            id="survey-focal-length"
            label="Focal length"
            unit="mm"
            value={focalLengthMm}
            onChange={(event) => setFocalLengthMm(event.target.value)}
          />
          <ToolNumberField
            id="survey-side-overlap"
            label="Side overlap"
            unit="%"
            value={sideOverlapPercent}
            onChange={(event) => setSideOverlapPercent(event.target.value)}
          />
          <ToolNumberField
            id="survey-front-overlap"
            label="Front overlap"
            unit="%"
            value={frontOverlapPercent}
            onChange={(event) => setFrontOverlapPercent(event.target.value)}
          />
          <ToolNumberField
            id="survey-ground-speed"
            label="Ground speed"
            unit="m/s"
            value={groundSpeedMps}
            onChange={(event) => setGroundSpeedMps(event.target.value)}
          />
          <ToolNumberField
            id="survey-turnaround"
            label="Turnaround allowance"
            unit="%"
            value={turnaroundAllowancePercent}
            onChange={(event) => setTurnaroundAllowancePercent(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Survey grid result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Survey grid geometry"
              label={`${format(result.areaLengthM, 0)} × ${format(result.areaWidthM, 0)} m`}
              description="The existing grid view relates the camera footprint and overlap targets to flight-line spacing and trigger cadence."
            >
              <SurveyGridMappingVisualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Map}
                label="Flight lines"
                value={result.flightLineCount.toString()}
                detail={`${format(result.lineSpacingM, 1)} m spacing`}
              />
              <ToolMetric
                icon={Images}
                label="Image count"
                value={result.totalPhotoCount.toString()}
                detail={`${result.photosPerLine} photos per line`}
              />
              <ToolMetric
                icon={Camera}
                label="Trigger interval"
                value={`${format(result.photoIntervalSeconds)} s`}
                detail={`${format(result.photoSpacingM, 1)} m along-track`}
              />
              <ToolMetric
                icon={Route}
                label="Flight time"
                value={`${format(result.estimatedFlightTimeMinutes, 1)} min`}
                detail={`${format(result.estimatedFlightDistanceM / 1000)} km path`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the survey-grid visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
