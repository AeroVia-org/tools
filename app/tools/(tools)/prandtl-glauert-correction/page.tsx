"use client";

import { Gauge, Sigma, Waves } from "lucide-react";

import { calculatePrandtlGlauertCorrection } from "@packages/backend/tools/logic/prandtl-glauert-correction";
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
import PrandtlGlauertCorrectionVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "mach", label: "Mach number", unit: "M", defaultValue: "0.72" },
  {
    key: "incompressibleLiftCoefficient",
    label: "Incompressible lift coefficient",
    unit: "CL0",
    defaultValue: "0.5",
  },
  {
    key: "incompressiblePressureCoefficient",
    label: "Incompressible pressure coefficient",
    unit: "Cp0",
    defaultValue: "-0.6",
  },
];

export default function PrandtlGlauertCorrectionPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculatePrandtlGlauertCorrection({
        mach: values.mach,
        incompressibleLiftCoefficient: values.incompressibleLiftCoefficient,
        incompressiblePressureCoefficient: values.incompressiblePressureCoefficient,
      }),
  });

  return (
    <ToolPage toolKey="prandtl-glauert-correction">
      <ToolConsole>
        <NumericToolFields toolKey="prandtl-glauert-correction" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Corrected CL"
                value={`${format(result.correctedLiftCoefficient)} CL`}
                detail={`${format(result.amplificationFactor, 3)}× incompressible CL`}
                icon={Sigma}
              />
              <ToolMetric
                label="Beta factor"
                value={format(result.beta)}
                detail={`sqrt(1 - M²) at M ${format(result.mach)}`}
                icon={Gauge}
              />
              <ToolMetric
                label="Corrected Cp"
                value={format(result.correctedPressureCoefficient)}
                detail={`${format(result.incompressiblePressureCoefficient, 3)} scaled by 1/beta`}
                icon={Waves}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="prandtl-glauert-correction result">
        {result ? (
          <ToolVisual
            title="Compressibility amplification"
            label={`M ${format(result.mach, 2)} · ×${format(result.amplificationFactor, 3)}`}
            description="The correction amplifies the small-disturbance pressure field around the airfoil."
          >
            <PrandtlGlauertCorrectionVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Use a subsonic Mach number below 1 to restore the compressibility field.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
