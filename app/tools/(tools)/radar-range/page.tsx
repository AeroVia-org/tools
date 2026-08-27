"use client";

import { Crosshair, Radar, Ruler, Waves } from "lucide-react";
import { useState } from "react";

import {
  calculateRadarRange,
  convertFrequencyToHz,
  convertGainToLinear,
  convertPowerToW,
  convertRcsToM2,
  convertSignalToW,
  type RadarRangeResult,
} from "@packages/backend/tools/logic/radar-range";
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
  ToolOutput,
  ToolPage,
  ToolQuantityField,
  ToolVisual,
} from "../../components/tool-page";
import Visualization from "./visualization";

export type InputUnits = {
  power: "W" | "kW" | "MW";
  gain: "dBi" | "linear";
  frequency: "MHz" | "GHz";
  rcs: "m²" | "dBsm";
  minSignal: "W" | "mW" | "dBm";
  range: "m" | "km" | "mi" | "nmi";
};

const powerUnits = ["W", "kW", "MW"].map((value) => ({ value, label: value }));
const gainUnits = [
  { value: "dBi", label: "dBi" },
  { value: "linear", label: "Linear" },
];
const frequencyUnits = ["MHz", "GHz"].map((value) => ({ value, label: value }));
const rcsUnits = ["m²", "dBsm"].map((value) => ({ value, label: value }));
const signalUnits = ["W", "mW", "dBm"].map((value) => ({ value, label: value }));
const rangeUnits = [
  { value: "km", label: "Kilometers (km)" },
  { value: "mi", label: "Miles (mi)" },
  { value: "nmi", label: "Nautical miles (nmi)" },
  { value: "m", label: "Meters (m)" },
];

function calculateRadarState(
  values: {
    transmitPower: string;
    antennaGain: string;
    frequency: string;
    rcs: string;
    minDetectableSignal: string;
  },
  units: InputUnits,
): { results: RadarRangeResult | null; error: string | null } {
  try {
    const parsed = {
      power: Number.parseFloat(values.transmitPower),
      gain: Number.parseFloat(values.antennaGain),
      frequency: Number.parseFloat(values.frequency),
      rcs: Number.parseFloat(values.rcs),
      signal: Number.parseFloat(values.minDetectableSignal),
    };
    if (Object.values(parsed).some(Number.isNaN)) throw new Error("Enter valid numbers for all radar inputs.");
    return {
      results: calculateRadarRange(
        convertPowerToW(parsed.power, units.power),
        convertGainToLinear(parsed.gain, units.gain),
        convertFrequencyToHz(parsed.frequency, units.frequency),
        convertRcsToM2(parsed.rcs, units.rcs),
        convertSignalToW(parsed.signal, units.minSignal),
      ),
      error: null,
    };
  } catch (error) {
    return {
      results: null,
      error: error instanceof Error ? error.message : "Unable to calculate radar range.",
    };
  }
}

function formatRange(rangeM: number, unit: InputUnits["range"]) {
  const values = { m: rangeM, km: rangeM / 1000, mi: rangeM / 1609.34, nmi: rangeM / 1852 };
  return values[unit].toLocaleString(undefined, {
    minimumFractionDigits: unit === "m" ? 0 : 2,
    maximumFractionDigits: unit === "m" ? 0 : 2,
  });
}

export default function RadarRangePage() {
  const [transmitPower, setTransmitPower] = useState("1000");
  const [antennaGain, setAntennaGain] = useState("30");
  const [frequency, setFrequency] = useState("1");
  const [rcs, setRcs] = useState("1");
  const [minDetectableSignal, setMinDetectableSignal] = useState("-100");
  const [units, setUnits] = useState<InputUnits>({
    power: "kW",
    gain: "dBi",
    frequency: "GHz",
    rcs: "m²",
    minSignal: "dBm",
    range: "km",
  });
  const { results, error } = calculateRadarState(
    { transmitPower, antennaGain, frequency, rcs, minDetectableSignal },
    units,
  );
  const displayRange = results ? formatRange(results.maxRangeM, units.range) : undefined;

  const setUnit = <K extends keyof InputUnits>(key: K, value: string) =>
    setUnits((current) => ({ ...current, [key]: value as InputUnits[K] }));

  return (
    <ToolPage toolKey="radar-range">
      <ToolConsole>
        <FieldGroup>
          <ToolQuantityField
            id="radar-transmit-power"
            label="Transmit power"
            value={transmitPower}
            onChange={(event) => setTransmitPower(event.target.value)}
            unit={units.power}
            units={powerUnits}
            onUnitChange={(value) => setUnit("power", value)}
          />
          <ToolQuantityField
            id="radar-antenna-gain"
            label="Antenna gain"
            value={antennaGain}
            onChange={(event) => setAntennaGain(event.target.value)}
            unit={units.gain}
            units={gainUnits}
            onUnitChange={(value) => setUnit("gain", value)}
          />
          <ToolQuantityField
            id="radar-frequency"
            label="Frequency"
            value={frequency}
            onChange={(event) => setFrequency(event.target.value)}
            unit={units.frequency}
            units={frequencyUnits}
            onUnitChange={(value) => setUnit("frequency", value)}
          />
          <ToolQuantityField
            id="radar-rcs"
            label="Target RCS"
            value={rcs}
            onChange={(event) => setRcs(event.target.value)}
            unit={units.rcs}
            units={rcsUnits}
            onUnitChange={(value) => setUnit("rcs", value)}
          />
          <ToolQuantityField
            id="radar-minimum-signal"
            label="Minimum detectable signal"
            value={minDetectableSignal}
            onChange={(event) => setMinDetectableSignal(event.target.value)}
            unit={units.minSignal}
            units={signalUnits}
            onUnitChange={(value) => setUnit("minSignal", value)}
          />
          <Field>
            <FieldLabel htmlFor="radar-range-unit">Range display unit</FieldLabel>
            <Select
              items={rangeUnits}
              value={units.range}
              onValueChange={(value) => value !== null && setUnit("range", value)}
            >
              <SelectTrigger id="radar-range-unit" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {rangeUnits.map((option) => (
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
      </ToolConsole>

      <ToolOutput aria-label="Radar range result">
        {results && displayRange ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Theoretical detection range"
              label={`${displayRange} ${units.range}`}
              description="The existing range-ring view places a representative target inside the calculated free-space detection boundary."
            >
              <Visualization results={results} displayRangeValue={displayRange} displayUnit={units.range} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Radar}
                label="Maximum range"
                value={`${displayRange} ${units.range}`}
                detail="Ideal monostatic radar equation"
              />
              <ToolMetric
                icon={Waves}
                label="Wavelength"
                value={`${results.wavelengthM.toExponential(3)} m`}
                detail="Derived from the selected frequency"
              />
              <ToolMetric
                icon={Ruler}
                label="Antenna gain"
                value={`${results.gainLinear.toLocaleString(undefined, { maximumFractionDigits: 1 })}×`}
                detail="Linear power gain"
              />
              <ToolMetric
                icon={Crosshair}
                label="Target RCS"
                value={`${results.rcsM2.toLocaleString(undefined, { maximumFractionDigits: 3 })} m²`}
                detail="Equivalent radar cross-section"
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the radar-range visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
