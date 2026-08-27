"use client";

import { Gauge, RotateCw, Thermometer } from "lucide-react";

import { calculateCompressorTipSpeed } from "@packages/backend/tools/logic/compressor-tip-speed";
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
import CompressorTipSpeedVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "rotorDiameterM", label: "Rotor diameter", unit: "m", defaultValue: "0.45" },
  { key: "rotationalSpeedRpm", label: "Rotational speed", unit: "rpm", defaultValue: "18000" },
  { key: "inletTemperatureK", label: "Inlet temperature", unit: "K", defaultValue: "288.15" },
  { key: "gamma", label: "Specific heat ratio", unit: "gamma", defaultValue: "1.4" },
  { key: "gasConstantJkgK", label: "Gas constant", unit: "J/kg/K", defaultValue: "287.05" },
];

export default function CompressorTipSpeedPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateCompressorTipSpeed({
        rotorDiameterM: values.rotorDiameterM,
        rotationalSpeedRpm: values.rotationalSpeedRpm,
        inletTemperatureK: values.inletTemperatureK,
        gamma: values.gamma,
        gasConstantJkgK: values.gasConstantJkgK,
      }),
  });

  return (
    <ToolPage toolKey="compressor-tip-speed">
      <ToolConsole>
        <NumericToolFields toolKey="compressor-tip-speed" fields={fields} columns="one" />
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="compressor-tip-speed result">
        {result ? (
          <>
            <ToolVisual
              title="Compressor tip Mach"
              label={`M ${format(result.tipMach)}`}
              description="Rotor diameter and rpm set blade-tip speed; inlet temperature sets the local sound speed."
            >
              <CompressorTipSpeedVisualization result={result} />
            </ToolVisual>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Tip Mach"
                value={`M ${format(result.tipMach)}`}
                detail={`${format(result.tipSpeedMps, 1)} m/s tip speed`}
                icon={Gauge}
              />
              <ToolMetric
                label="Tip speed"
                value={`${format(result.tipSpeedMps, 1)} m/s`}
                detail={`${format(result.speedOfSoundMps, 1)} m/s sound speed`}
                icon={RotateCw}
              />
              <ToolMetric
                label="Corrected speed"
                value={`${format(result.correctedSpeedRpm)} rpm`}
                detail="referenced to 288.15 K"
                icon={Thermometer}
              />
            </ToolMetrics>
          </>
        ) : (
          <ToolEmpty>Correct the inputs to restore the rotor-speed diagram.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
