"use client";

import { Gauge, Percent, Zap } from "lucide-react";

import { analyzeIdealBraytonCycle } from "@packages/backend/tools/logic/brayton-cycle-analyzer";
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
import BraytonCycleVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "compressorPressureRatio", label: "Pressure ratio", unit: "-", defaultValue: "10" },
  { key: "inletTemperatureK", label: "Inlet temperature", unit: "K", defaultValue: "288" },
  { key: "turbineInletTemperatureK", label: "Turbine inlet temperature", unit: "K", defaultValue: "1400" },
  { key: "gamma", label: "Specific heat ratio", unit: "-", defaultValue: "1.4" },
  { key: "specificHeatJkgK", label: "Specific heat", unit: "J/kg/K", defaultValue: "1004" },
];

export default function BraytonCycleAnalyzerPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      analyzeIdealBraytonCycle({
        compressorPressureRatio: values.compressorPressureRatio,
        inletTemperatureK: values.inletTemperatureK,
        turbineInletTemperatureK: values.turbineInletTemperatureK,
        gamma: values.gamma,
        specificHeatJkgK: values.specificHeatJkgK,
      }),
  });

  return (
    <ToolPage toolKey="brayton-cycle-analyzer">
      <ToolConsole>
        <NumericToolFields toolKey="brayton-cycle-analyzer" fields={fields} columns="one" />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="brayton-cycle-analyzer result">
        {result ? (
          <>
            <ToolVisual
              title="Ideal Brayton cycle"
              label={`η ${format(result.thermalEfficiency * 100, 1)}%`}
              description="Compression, heat addition, and expansion produce net shaft work."
            >
              <BraytonCycleVisualization result={result} />
            </ToolVisual>

            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Thermal efficiency"
                value={`${format(result.thermalEfficiency * 100)}%`}
                detail="ideal cycle"
                icon={Percent}
              />
              <ToolMetric
                label="Net specific work"
                value={`${format(result.netSpecificWorkJkg / 1000)} kJ/kg`}
                detail="turbine minus compressor"
                icon={Zap}
              />
              <ToolMetric
                label="Back-work ratio"
                value={format(result.backWorkRatio, 3)}
                detail="compressor / turbine work"
                icon={Gauge}
              />
            </ToolMetrics>

            <div className="border-border/70 mt-6 grid gap-3 border-t pt-5 text-sm">
              <DetailRow label="Compressor exit temperature" value={`${format(result.compressorExitTemperatureK)} K`} />
              <DetailRow label="Turbine exit temperature" value={`${format(result.turbineExitTemperatureK)} K`} />
              <DetailRow label="Heat added" value={`${format(result.heatAddedJkg / 1000)} kJ/kg`} />
            </div>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the Brayton-cycle path.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border/70 flex min-w-0 items-center justify-between gap-4 border-b pb-2 last:border-0">
      <span className="text-muted-foreground min-w-0">{label}</span>
      <span className="text-foreground min-w-0 text-right font-mono font-semibold break-words tabular-nums">
        {value}
      </span>
    </div>
  );
}
