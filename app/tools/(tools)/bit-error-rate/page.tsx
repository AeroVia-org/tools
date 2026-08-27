"use client";

import { ChartSpline, Repeat2, Signal, Waves, Zap } from "lucide-react";
import { useState } from "react";

import { type BerModulation, calculateBitErrorRate } from "@packages/backend/tools/logic/bit-error-rate";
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

const BER_FLOOR = 1e-12;
const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
const formatProbability = (value: number) =>
  value <= 0 ? `< ${BER_FLOOR.toExponential(0)}` : value < 0.001 ? value.toExponential(3) : format(value, 4);
const formatCount = (value: number | null) =>
  value === null
    ? "more than 1 trillion"
    : new Intl.NumberFormat("en-US", {
        maximumFractionDigits: value >= 100 ? 0 : 1,
        notation: value >= 1_000_000 ? "compact" : "standard",
      }).format(value);

function calculateBerState(modulation: BerModulation, ebN0Db: string) {
  try {
    const ebN0 = Number.parseFloat(ebN0Db);
    if (Number.isNaN(ebN0)) throw new Error("Enter a valid Eb/N0 value.");
    return { result: calculateBitErrorRate({ modulation, ebN0Db: ebN0 }), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to calculate bit error rate.",
    };
  }
}

export default function BitErrorRateCalculatorPage() {
  const [modulation, setModulation] = useState<BerModulation>("bpsk");
  const [ebN0Db, setEbN0Db] = useState("10");
  const { result, error } = calculateBerState(modulation, ebN0Db);

  return (
    <ToolPage toolKey="bit-error-rate">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="ber-modulation">Modulation</FieldLabel>
            <ToggleGroup
              aria-labelledby="ber-modulation"
              className="grid w-full grid-cols-2 uppercase"
              spacing={0}
              variant="outline"
              value={[modulation]}
              onValueChange={(values) => values[0] && setModulation(values[0] as BerModulation)}
            >
              <ToggleGroupItem value="bpsk">BPSK</ToggleGroupItem>
              <ToggleGroupItem value="qpsk">QPSK</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          <ToolNumberField
            id="ebn0"
            label="Eb/N0"
            unit="dB"
            min="-5"
            max="30"
            step="0.1"
            value={ebN0Db}
            onChange={(event) => setEbN0Db(event.target.value)}
          />
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Bit error rate"
                value={formatProbability(result.bitErrorRate)}
                detail="Coherent AWGN detection"
                icon={Zap}
              />
              <ToolMetric
                label="Symbol error rate"
                value={formatProbability(result.symbolErrorRate)}
                detail={`${result.bitsPerSymbol} bits per symbol`}
                icon={ChartSpline}
              />
              <ToolMetric
                label="Eb/N0 linear"
                value={format(result.ebN0Linear, 3)}
                detail="Power ratio"
                icon={Signal}
              />
              <ToolMetric
                label="Modulation"
                value={result.modulation.toUpperCase()}
                detail={`${result.bitsPerSymbol} bits per symbol`}
                icon={Waves}
              />
              <ToolMetric
                label="Expected spacing"
                value={`1 / ${formatCount(result.requiredBitsForOneExpectedError)}`}
                detail="bits per expected error"
                icon={Repeat2}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="bit-error-rate result">
        {result ? (
          <ToolVisual
            title="Error probability across Eb/N0"
            label={`${result.modulation.toUpperCase()} · ${format(result.ebN0Db, 1)} dB`}
            description="Coherent detection error probability falls rapidly as energy per bit rises above the noise density."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the error-probability curve.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
