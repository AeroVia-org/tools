"use client";

import { Activity, Gauge, TrendingUp } from "lucide-react";

import { estimateDragPolar } from "@packages/backend/tools/logic/drag-polar-estimator";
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
import DragPolarVisualization from "./visualization";

const format = (value: number, digits = 4) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "liftCoefficient1", label: "First CL", unit: "-", defaultValue: "0.2" },
  { key: "dragCoefficient1", label: "First CD", unit: "-", defaultValue: "0.022" },
  { key: "liftCoefficient2", label: "Second CL", unit: "-", defaultValue: "0.8" },
  { key: "dragCoefficient2", label: "Second CD", unit: "-", defaultValue: "0.058" },
  { key: "targetLiftCoefficient", label: "Target CL", unit: "-", defaultValue: "0.5" },
];

export default function DragPolarEstimatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      estimateDragPolar({
        liftCoefficient1: values.liftCoefficient1,
        dragCoefficient1: values.dragCoefficient1,
        liftCoefficient2: values.liftCoefficient2,
        dragCoefficient2: values.dragCoefficient2,
        targetLiftCoefficient: values.targetLiftCoefficient,
      }),
  });

  return (
    <ToolPage toolKey="drag-polar-estimator">
      <ToolConsole>
        <NumericToolFields toolKey="drag-polar-estimator" fields={fields} columns="one" />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="drag-polar-estimator result">
        {result ? (
          <>
            <ToolVisual
              title="Drag polar fit"
              description="Two measured points define the parabolic polar; the target and best-L/D points lie on the fitted curve."
            >
              <DragPolarVisualization result={result} />
            </ToolVisual>

            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Zero-lift drag"
                value={format(result.zeroLiftDragCoefficient)}
                detail="CD0"
                icon={Gauge}
              />
              <ToolMetric
                label="Induced factor"
                value={format(result.inducedDragFactor)}
                detail="polar curvature K"
                icon={Activity}
              />
              <ToolMetric
                label="Target drag coefficient"
                value={format(result.targetDragCoefficient)}
                detail={`at CL ${format(result.targetLiftCoefficient, 3)}`}
                icon={Gauge}
              />
              <ToolMetric
                label="Maximum L/D"
                value={format(result.maximumLiftToDragRatio, 2)}
                detail={`CL* ${format(result.optimumLiftCoefficient, 3)}`}
                icon={TrendingUp}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the fitted drag polar.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
