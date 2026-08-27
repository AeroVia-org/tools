"use client";

import { Gauge, Ruler, Scale } from "lucide-react";

import { calculatePlateBucklingCalculator } from "@packages/backend/tools/logic/plate-buckling";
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
import PlateBucklingCalculatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "bucklingCoefficient", label: "Buckling coefficient", unit: "k", defaultValue: "4" },
  { key: "elasticModulusGpa", label: "Elastic modulus", unit: "GPa", defaultValue: "70" },
  { key: "poissonRatio", label: "Poisson ratio", unit: "nu", defaultValue: "0.33" },
  { key: "thicknessMm", label: "Plate thickness", unit: "mm", defaultValue: "2" },
  { key: "plateWidthMm", label: "Plate width", unit: "mm", defaultValue: "120" },
];

export default function PlateBucklingCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculatePlateBucklingCalculator({
        bucklingCoefficient: values.bucklingCoefficient,
        elasticModulusGpa: values.elasticModulusGpa,
        poissonRatio: values.poissonRatio,
        thicknessMm: values.thicknessMm,
        plateWidthMm: values.plateWidthMm,
      }),
  });

  return (
    <ToolPage toolKey="plate-buckling">
      <ToolConsole>
        <NumericToolFields toolKey="plate-buckling" fields={fields} />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Critical stress"
                value={`${format(result.criticalStressMpa)} MPa`}
                detail={result.coefficientInterpretation}
                icon={Gauge}
              />
              <ToolMetric
                label="Width / thickness"
                value={format(result.slendernessRatio)}
                detail={`t / b = ${format(result.thicknessToWidthRatio, 4)}`}
                icon={Ruler}
              />
              <ToolMetric
                label="Critical line load"
                value={`${format(result.criticalLoadNPerMm)} N/mm`}
                detail={`${format(result.criticalLoadNPerM / 1000, 1)} kN/m`}
                icon={Scale}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="plate-buckling result">
        {result ? (
          <ToolVisual
            title="Plate buckling"
            label={`${format(result.criticalStressMpa, 1)} MPa critical`}
            description="Compression excites the first local mode; stiffness rises with the square of thickness over width."
          >
            <PlateBucklingCalculatorVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the plate buckling result.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
