"use client";

import { Radio, Ruler, SatelliteDish, ScanLine } from "lucide-react";
import { useState } from "react";

import { calculateParabolicAntennaGain } from "@packages/backend/tools/logic/antenna-gain";
import { FieldGroup } from "@packages/ui/components/ui/field";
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

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

function getAntennaGainResult(diameterM: string, frequencyGHz: string, apertureEfficiencyPercent: string) {
  try {
    const diameter = Number.parseFloat(diameterM);
    const frequency = Number.parseFloat(frequencyGHz);
    const efficiencyPercent = Number.parseFloat(apertureEfficiencyPercent);
    if ([diameter, frequency, efficiencyPercent].some(Number.isNaN)) {
      throw new Error("Enter valid diameter, frequency, and aperture efficiency values.");
    }
    return {
      result: calculateParabolicAntennaGain({
        diameterM: diameter,
        frequencyGHz: frequency,
        apertureEfficiency: efficiencyPercent / 100,
      }),
      error: null,
    };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate antenna gain.",
    };
  }
}

export default function AntennaGainCalculatorPage() {
  const [diameterM, setDiameterM] = useState("1.2");
  const [frequencyGHz, setFrequencyGHz] = useState("12");
  const [apertureEfficiencyPercent, setApertureEfficiencyPercent] = useState("55");
  const { result, error } = getAntennaGainResult(diameterM, frequencyGHz, apertureEfficiencyPercent);

  return (
    <ToolPage toolKey="antenna-gain">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="antenna-diameter"
            label="Dish diameter"
            unit="m"
            min="0.001"
            step="0.1"
            value={diameterM}
            onChange={(event) => setDiameterM(event.target.value)}
          />
          <ToolNumberField
            id="antenna-frequency"
            label="Frequency"
            unit="GHz"
            min="0.001"
            step="0.1"
            value={frequencyGHz}
            onChange={(event) => setFrequencyGHz(event.target.value)}
          />
          <ToolNumberField
            id="antenna-efficiency"
            label="Aperture efficiency"
            unit="%"
            min="0.1"
            max="100"
            step="1"
            value={apertureEfficiencyPercent}
            onChange={(event) => setApertureEfficiencyPercent(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Antenna gain result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Main-lobe geometry"
              label={`${format(result.gainDbi)} dBi`}
              description="The existing beam view shows how aperture size in wavelengths sets the half-power and first-null widths."
            >
              <Visualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={SatelliteDish}
                label="Peak gain"
                value={`${format(result.gainDbi)} dBi`}
                detail={`${format(result.gainLinear, 0)}× isotropic`}
              />
              <ToolMetric
                icon={ScanLine}
                label="Half-power beamwidth"
                value={`${format(result.halfPowerBeamwidthDeg)}°`}
                detail="Approximate 3 dB beamwidth"
              />
              <ToolMetric
                icon={Radio}
                label="First-null beamwidth"
                value={`${format(result.firstNullBeamwidthDeg)}°`}
                detail="Circular aperture estimate"
              />
              <ToolMetric
                icon={Ruler}
                label="Effective aperture"
                value={`${format(result.effectiveApertureM2, 3)} m²`}
                detail={`${format(result.wavelengthM, 4)} m wavelength`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the reflector-beam visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
