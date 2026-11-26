"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { Focus, Ruler, Search } from "lucide-react";

import { calculateTelescopeFocalLength } from "@packages/backend/tools/logic/telescope-focal-length";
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
import TelescopeFocalLengthVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  {
    key: "telescopeFocalLengthMm",
    label: "Telescope focal length",
    unit: "mm",
    metricUnit: "mm",
    imperialUnit: "mm",
    defaultValue: "800",
  },
  { key: "apertureMm", label: "Aperture", unit: "mm", metricUnit: "mm", imperialUnit: "mm", defaultValue: "100" },
  {
    key: "eyepieceFocalLengthMm",
    label: "Eyepiece focal length",
    unit: "mm",
    metricUnit: "mm",
    imperialUnit: "mm",
    defaultValue: "20",
  },
  { key: "barlowFactor", label: "Barlow/reducer factor", unit: "x", defaultValue: "2" },
];

export default function TelescopeFocalLengthCalculatorPage() {
  const units = useToolUnits();
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateTelescopeFocalLength({
        telescopeFocalLengthMm: values.telescopeFocalLengthMm,
        apertureMm: values.apertureMm,
        eyepieceFocalLengthMm: values.eyepieceFocalLengthMm,
        barlowFactor: values.barlowFactor,
      }),
  });

  return (
    <ToolPage toolKey="telescope-focal-length">
      <ToolConsole>
        <NumericToolFields toolKey="telescope-focal-length" fields={fields} />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="telescope-focal-length result">
        {result ? (
          <>
            <ToolVisual
              title="Equivalent focal train"
              label={`${units.format(result.effectiveFocalLengthMm, "mm", 0, "mm")}`}
              description="The Barlow or reducer is folded into the effective focal length shown by this simplified optical train."
            >
              <TelescopeFocalLengthVisualization result={result} />
            </ToolVisual>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Effective focal length"
                value={`${units.format(result.effectiveFocalLengthMm, "mm", 1, "mm")}`}
                detail={`${format(result.barlowFactor)}× factor`}
                icon={Ruler}
              />
              <ToolMetric
                label="Magnification"
                value={`${format(result.magnification, 1)}×`}
                detail={`exit pupil ${units.format(result.exitPupilMm, "mm", 2, "mm")}`}
                icon={Search}
              />
              <ToolMetric
                label="Focal ratio"
                value={`f/${format(result.focalRatio, 1)}`}
                detail="effective focal ratio"
                icon={Focus}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the focal train.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
