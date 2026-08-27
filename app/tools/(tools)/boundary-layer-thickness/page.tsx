"use client";

import { Activity, Gauge, Waves } from "lucide-react";

import { calculateBoundaryLayerThickness } from "@packages/backend/tools/logic/boundary-layer-thickness";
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
import BoundaryLayerThicknessVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "distanceFromLeadingEdgeM", label: "Distance from leading edge", unit: "m", defaultValue: "1.5" },
  { key: "velocityMps", label: "Freestream velocity", unit: "m/s", defaultValue: "60" },
  { key: "densityKgM3", label: "Density", unit: "kg/m3", defaultValue: "1.225" },
  { key: "dynamicViscosityPaS", label: "Dynamic viscosity", unit: "Pa s", defaultValue: "0.00001789" },
];

export default function BoundaryLayerThicknessPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateBoundaryLayerThickness({
        distanceFromLeadingEdgeM: values.distanceFromLeadingEdgeM,
        velocityMps: values.velocityMps,
        densityKgM3: values.densityKgM3,
        dynamicViscosityPaS: values.dynamicViscosityPaS,
      }),
  });

  return (
    <ToolPage toolKey="boundary-layer-thickness">
      <ToolConsole>
        <NumericToolFields toolKey="boundary-layer-thickness" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Turbulent thickness"
                value={`${format(result.turbulentThicknessM, 4)} m`}
                detail={`${format(result.turbulentThicknessM * 1000, 1)} mm at x = ${format(result.distanceFromLeadingEdgeM)} m`}
                icon={Waves}
              />
              <ToolMetric
                label="Local Reynolds number"
                value={format(result.reynoldsNumberX, 0)}
                detail="based on freestream and plate station"
                icon={Gauge}
              />
              <ToolMetric
                label="Average Cf comparison"
                value={`${format(result.laminarSkinFriction, 5)} / ${format(result.turbulentSkinFriction, 5)}`}
                detail="laminar / turbulent flat-plate estimate"
                icon={Activity}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="boundary-layer-thickness result">
        {result ? (
          <ToolVisual
            title="Flat-plate growth at the selected station"
            label={`Re_x ${format(result.reynoldsNumberX, 0)}`}
            description="Laminar and turbulent correlations give different boundary-layer thickness and skin-friction limits."
          >
            <BoundaryLayerThicknessVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the boundary-layer profile.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
