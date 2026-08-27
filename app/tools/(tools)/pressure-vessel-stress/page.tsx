"use client";

import { CircleGauge, Gauge, Ratio } from "lucide-react";
import { useState } from "react";

import {
  calculateThinWallPressureStress,
  type PressureVesselShape,
} from "@packages/backend/tools/logic/pressure-vessel-stress";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import { Separator } from "@packages/ui/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@packages/ui/components/ui/toggle-group";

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

function calculateVesselState(
  shape: PressureVesselShape,
  pressureValue: string,
  radiusValue: string,
  thicknessValue: string,
) {
  try {
    const values = [pressureValue, radiusValue, thicknessValue].map(Number.parseFloat);
    if (values.some(Number.isNaN)) throw new Error("Enter valid pressure, radius, and wall thickness values.");
    return {
      result: calculateThinWallPressureStress({
        shape,
        internalPressureMpa: values[0] ?? Number.NaN,
        radiusM: values[1] ?? Number.NaN,
        wallThicknessM: values[2] ?? Number.NaN,
      }),
      error: null,
    };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate pressure vessel stress.",
    };
  }
}

export default function PressureVesselStressPage() {
  const [shape, setShape] = useState<PressureVesselShape>("cylinder");
  const [internalPressureMpa, setInternalPressureMpa] = useState("2");
  const [radiusM, setRadiusM] = useState("0.5");
  const [wallThicknessM, setWallThicknessM] = useState("0.005");
  const { result, error } = calculateVesselState(shape, internalPressureMpa, radiusM, wallThicknessM);

  return (
    <ToolPage toolKey="pressure-vessel-stress">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="pressure-vessel-shape">Shell shape</FieldLabel>
            <ToggleGroup
              aria-labelledby="pressure-vessel-shape"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[shape]}
              onValueChange={(values) => values[0] && setShape(values[0] as PressureVesselShape)}
            >
              <ToggleGroupItem value="cylinder">Cylinder</ToggleGroupItem>
              <ToggleGroupItem value="sphere">Sphere</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          <ToolNumberField
            id="pressure-vessel-pressure"
            label="Internal pressure"
            unit="MPa"
            value={internalPressureMpa}
            min="0.001"
            step="0.1"
            onChange={(event) => setInternalPressureMpa(event.target.value)}
          />
          <ToolNumberField
            id="pressure-vessel-radius"
            label="Mean radius"
            unit="m"
            value={radiusM}
            min="0.001"
            step="0.01"
            onChange={(event) => setRadiusM(event.target.value)}
          />
          <ToolNumberField
            id="pressure-vessel-thickness"
            label="Wall thickness"
            unit="m"
            value={wallThicknessM}
            min="0.000001"
            step="0.001"
            onChange={(event) => setWallThicknessM(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Pressure vessel result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title={`${shape === "cylinder" ? "Cylindrical" : "Spherical"} shell stresses`}
              label={`r/t ${format(result.radiusToThicknessRatio, 1)}`}
              description="The existing shell view preserves the membrane-stress directions and thin-wall validity indication."
            >
              <Visualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={CircleGauge}
                label="Hoop stress"
                value={`${format(result.hoopStressMpa, 2)} MPa`}
                detail="Circumferential shell stress"
              />
              <ToolMetric
                icon={Gauge}
                label="Longitudinal stress"
                value={`${format(result.longitudinalStressMpa, 2)} MPa`}
                detail="Axial membrane stress"
              />
              <ToolMetric
                icon={Ratio}
                label="Radius/thickness"
                value={format(result.radiusToThicknessRatio, 1)}
                detail={result.thinWallValid ? "Thin-wall range" : "Below thin-wall range"}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the pressure-vessel visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
