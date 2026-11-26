"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { Compass, MapPinned, Route } from "lucide-react";

import { calculateGeodesicDistanceBearings } from "@packages/backend/tools/logic/geodesic-distance-bearings";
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
import GeodesicVisualization from "./visualization";

const format = (value: number, digits = 3) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "startLatitudeDeg", label: "Start latitude", unit: "deg", defaultValue: "51.4778" },
  { key: "startLongitudeDeg", label: "Start longitude", unit: "deg", defaultValue: "-0.0014" },
  { key: "endLatitudeDeg", label: "End latitude", unit: "deg", defaultValue: "40.6413" },
  { key: "endLongitudeDeg", label: "End longitude", unit: "deg", defaultValue: "-73.7781" },
  { key: "earthRadiusKm", label: "Earth radius", unit: "km", defaultValue: "6371.0088" },
];

export default function GeodesicDistanceBearingsPage() {
  const units = useToolUnits();
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateGeodesicDistanceBearings({
        startLatitudeDeg: values.startLatitudeDeg,
        startLongitudeDeg: values.startLongitudeDeg,
        endLatitudeDeg: values.endLatitudeDeg,
        endLongitudeDeg: values.endLongitudeDeg,
        earthRadiusKm: values.earthRadiusKm,
      }),
  });

  return (
    <ToolPage toolKey="geodesic-distance-bearings">
      <ToolConsole>
        <NumericToolFields toolKey="geodesic-distance-bearings" fields={fields} columns="one" />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="geodesic-distance-bearings result">
        {result ? (
          <>
            <ToolVisual
              title="Great-circle route"
              label={`${units.format(result.distanceKm, "km", 0)}`}
              description="The shortest spherical route follows a great-circle arc while the local bearing rotates along the track."
            >
              <GeodesicVisualization result={result} />
            </ToolVisual>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Great-circle distance"
                value={`${units.format(result.distanceKm, "km", 2)}`}
                detail={`central angle ${format(result.centralAngleDeg, 3)} deg`}
                icon={Route}
              />
              <ToolMetric
                label="Initial bearing"
                value={`${format(result.initialBearingDeg, 2)} deg`}
                detail="leaving the start point"
                icon={Compass}
              />
              <ToolMetric
                label="Final bearing"
                value={`${format(result.finalBearingDeg, 2)} deg`}
                detail="arriving at the end point"
                icon={MapPinned}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the great-circle route.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
