"use client";

import { BadgeCheck, Gauge, Radio } from "lucide-react";
import { useState } from "react";

import { calculateModulationIndex } from "@packages/backend/tools/logic/modulation-index";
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

type Mode = "am-envelope" | "fm-carson";
const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
function calculateModulationState(values: {
  mode: Mode;
  maximumEnvelopeVoltage: string;
  minimumEnvelopeVoltage: string;
  peakFrequencyDeviationHz: string;
  modulatingFrequencyHz: string;
}) {
  try {
    if (values.mode === "am-envelope") {
      const maximumEnvelopeVoltage = Number.parseFloat(values.maximumEnvelopeVoltage);
      const minimumEnvelopeVoltage = Number.parseFloat(values.minimumEnvelopeVoltage);
      if ([maximumEnvelopeVoltage, minimumEnvelopeVoltage].some(Number.isNaN))
        throw new Error("Enter valid AM envelope voltages.");
      return {
        result: calculateModulationIndex({ mode: values.mode, maximumEnvelopeVoltage, minimumEnvelopeVoltage }),
        error: null,
      };
    }
    const peakFrequencyDeviationHz = Number.parseFloat(values.peakFrequencyDeviationHz);
    const modulatingFrequencyHz = Number.parseFloat(values.modulatingFrequencyHz);
    if ([peakFrequencyDeviationHz, modulatingFrequencyHz].some(Number.isNaN))
      throw new Error("Enter valid FM frequency deviation and modulating frequency.");
    return {
      result: calculateModulationIndex({ mode: values.mode, peakFrequencyDeviationHz, modulatingFrequencyHz }),
      error: null,
    };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate modulation index.",
    };
  }
}

export default function ModulationIndexCalculatorPage() {
  const [mode, setMode] = useState<Mode>("am-envelope");
  const [maximumEnvelopeVoltage, setMaximumEnvelopeVoltage] = useState("9");
  const [minimumEnvelopeVoltage, setMinimumEnvelopeVoltage] = useState("3");
  const [peakFrequencyDeviationHz, setPeakFrequencyDeviationHz] = useState("75000");
  const [modulatingFrequencyHz, setModulatingFrequencyHz] = useState("15000");
  const { result, error } = calculateModulationState({
    mode,
    maximumEnvelopeVoltage,
    minimumEnvelopeVoltage,
    peakFrequencyDeviationHz,
    modulatingFrequencyHz,
  });
  const classification = result
    ? result.mode === "am-envelope"
      ? result.overmodulated
        ? "Over"
        : "Valid"
      : result.narrowband
        ? "NBFM"
        : "WBFM"
    : "";

  return (
    <ToolPage toolKey="modulation-index">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="modulation-mode">Mode</FieldLabel>
            <ToggleGroup
              aria-labelledby="modulation-mode"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[mode]}
              onValueChange={(values) => values[0] && setMode(values[0] as Mode)}
            >
              <ToggleGroupItem value="am-envelope">AM envelope</ToggleGroupItem>
              <ToggleGroupItem value="fm-carson">FM Carson</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          {mode === "am-envelope" ? (
            <>
              <ToolNumberField
                id="vmax"
                label="Maximum envelope"
                unit="V"
                min="0.001"
                step="0.1"
                value={maximumEnvelopeVoltage}
                onChange={(event) => setMaximumEnvelopeVoltage(event.target.value)}
              />
              <ToolNumberField
                id="vmin"
                label="Minimum envelope"
                unit="V"
                min="0"
                step="0.1"
                value={minimumEnvelopeVoltage}
                onChange={(event) => setMinimumEnvelopeVoltage(event.target.value)}
              />
            </>
          ) : (
            <>
              <ToolNumberField
                id="deviation"
                label="Peak deviation"
                unit="Hz"
                min="0.001"
                step="100"
                value={peakFrequencyDeviationHz}
                onChange={(event) => setPeakFrequencyDeviationHz(event.target.value)}
              />
              <ToolNumberField
                id="modulating"
                label="Modulating frequency"
                unit="Hz"
                min="0.001"
                step="100"
                value={modulatingFrequencyHz}
                onChange={(event) => setModulatingFrequencyHz(event.target.value)}
              />
            </>
          )}
        </FieldGroup>
        <ToolError message={error} />
        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Modulation index"
                value={format(result.modulationIndex, 3)}
                detail={result.mode === "am-envelope" ? "AM m" : "FM beta"}
              />
              <ToolMetric
                icon={Radio}
                label={result.mode === "am-envelope" ? "Modulation" : "Bandwidth"}
                value={
                  result.mode === "am-envelope"
                    ? `${format(result.modulationPercent, 1)}%`
                    : `${format(result.carsonBandwidthKhz, 2)} kHz`
                }
                detail={result.mode === "am-envelope" ? "Envelope depth" : "Carson rule"}
              />
              <ToolMetric
                icon={BadgeCheck}
                label="Classification"
                value={classification}
                detail="First-order lab classification"
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>
      <ToolOutput aria-label="modulation-index result">
        {result ? (
          <ToolVisual
            title="Modulated waveform"
            label={result.mode === "am-envelope" ? "AM envelope" : "FM Carson"}
            description={
              result.mode === "am-envelope"
                ? "Envelope depth changes amplitude."
                : "Peak deviation changes instantaneous frequency."
            }
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the waveform.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
