"use client";

import { Gauge, Radio, Waves, Zap } from "lucide-react";
import { useState } from "react";

import { calculateDopplerShift } from "@packages/backend/tools/logic/doppler-shift";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/ui/select";
import { Separator } from "@packages/ui/components/ui/separator";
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

type Motion = "closing" | "opening";
const motionOptions = [
  { label: "Closing - received frequency increases", value: "closing" },
  { label: "Opening - received frequency decreases", value: "opening" },
] as const;
const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateDopplerState(frequencyMHz: string, radialVelocityKms: string, motion: Motion) {
  try {
    const frequency = Number.parseFloat(frequencyMHz);
    const radialVelocity = Number.parseFloat(radialVelocityKms);
    if ([frequency, radialVelocity].some(Number.isNaN))
      throw new Error("Enter valid carrier frequency and radial velocity values.");
    return {
      result: calculateDopplerShift({
        transmitFrequencyHz: frequency * 1e6,
        radialVelocityMps: radialVelocity * 1000,
        closing: motion === "closing",
      }),
      error: null,
    };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate Doppler shift.",
    };
  }
}

export default function DopplerShiftCalculatorPage() {
  const [frequencyMHz, setFrequencyMHz] = useState("145.8");
  const [radialVelocityKms, setRadialVelocityKms] = useState("7.5");
  const [motion, setMotion] = useState<Motion>("closing");
  const { result, error } = calculateDopplerState(frequencyMHz, radialVelocityKms, motion);

  return (
    <ToolPage toolKey="doppler-shift">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="frequency"
            label="Transmit frequency"
            unit="MHz"
            min="0.000001"
            step="0.1"
            value={frequencyMHz}
            onChange={(event) => setFrequencyMHz(event.target.value)}
          />
          <ToolNumberField
            id="velocity"
            label="Radial speed"
            unit="km/s"
            min="0"
            step="0.1"
            value={radialVelocityKms}
            onChange={(event) => setRadialVelocityKms(event.target.value)}
          />
          <Field>
            <FieldLabel htmlFor="motion">Relative motion</FieldLabel>
            <Select items={motionOptions} value={motion} onValueChange={(value) => setMotion(value as Motion)}>
              <SelectTrigger id="motion" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {motionOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
        <ToolError message={error} />
        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Frequency shift"
                value={`${format(result.frequencyShiftKHz, 3)} kHz`}
                detail={`${format(result.frequencyShiftHz, 2)} Hz`}
                icon={Waves}
              />
              <ToolMetric
                label="Received frequency"
                value={`${format(result.receivedFrequencyMHz, 6)} MHz`}
                detail={`${result.closing ? "Closing" : "Opening"} link`}
                icon={Radio}
              />
              <ToolMetric
                label="Fractional shift"
                value={`${format(result.fractionalShiftPpm, 3)} ppm`}
                detail={`beta ${result.beta.toExponential(3)}`}
                icon={Gauge}
              />
              <ToolMetric
                label="Carrier wavelength"
                value={`${format(result.wavelengthM, 4)} m`}
                detail={`${format(result.transmitFrequencyHz / 1e6, 6)} MHz`}
                icon={Zap}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>
      <ToolOutput aria-label="doppler-shift result">
        {result ? (
          <ToolVisual
            title="Pass geometry"
            label={`${result.closing ? "Closing" : "Opening"} · ${format(result.radialVelocityMps / 1000, 2)} km/s`}
            description="Radial relative motion shifts the received carrier above or below the transmitted frequency."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the pass geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
