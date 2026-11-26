"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { Compass, Wind } from "lucide-react";

import { calculateWindComponents } from "@packages/backend/tools/logic/wind-components";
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
import WindComponentsVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "runwayHeadingDeg", label: "Runway heading", unit: "deg", defaultValue: "90" },
  { key: "windFromDeg", label: "Wind from", unit: "deg", defaultValue: "120" },
  { key: "windSpeedKt", label: "Wind speed", unit: "kt", defaultValue: "20" },
];

export default function WindComponentsCalculatorPage() {
  const units = useToolUnits();
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateWindComponents({
        runwayHeadingDeg: values.runwayHeadingDeg,
        windFromDeg: values.windFromDeg,
        windSpeedKt: values.windSpeedKt,
      }),
  });

  return (
    <ToolPage toolKey="wind-components">
      <ToolConsole>
        <NumericToolFields toolKey="wind-components" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Headwind component"
                value={`${units.format(result.headwindComponentKt, "kt", 2)}`}
                detail={result.headwindComponentKt < 0 ? "Tailwind" : "Headwind"}
                icon={Wind}
              />
              <ToolMetric
                label="Crosswind component"
                value={`${units.format(Math.abs(result.crosswindComponentKt), "kt", 2)}`}
                detail={result.crosswindDirection}
                icon={Wind}
              />
              <ToolMetric
                label="Relative wind angle"
                value={`${format(result.relativeWindAngleDeg)}°`}
                icon={Compass}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="wind-components result">
        {result ? (
          <ToolVisual
            title="Runway wind triangle"
            label={`${format(result.relativeWindAngleDeg, 1)}° relative`}
            description="The wind vector resolves into along-runway and cross-runway components."
          >
            <WindComponentsVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the wind triangle.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
