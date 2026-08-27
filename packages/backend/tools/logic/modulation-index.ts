import { z } from "zod";
import type { ToolManifest } from "../types";

export type ModulationMode = "am-envelope" | "fm-carson";

export type ModulationIndexResult =
  | {
      mode: "am-envelope";
      maximumEnvelopeVoltage: number;
      minimumEnvelopeVoltage: number;
      modulationIndex: number;
      modulationPercent: number;
      totalPowerRatioToCarrier: number;
      sidebandPowerRatioToCarrier: number;
      overmodulated: boolean;
    }
  | {
      mode: "fm-carson";
      peakFrequencyDeviationHz: number;
      modulatingFrequencyHz: number;
      modulationIndex: number;
      carsonBandwidthHz: number;
      carsonBandwidthKhz: number;
      narrowband: boolean;
    };

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function calculateModulationIndex(
  input:
    | {
        mode: "am-envelope";
        maximumEnvelopeVoltage: number;
        minimumEnvelopeVoltage: number;
      }
    | {
        mode: "fm-carson";
        peakFrequencyDeviationHz: number;
        modulatingFrequencyHz: number;
      },
): ModulationIndexResult {
  if (input.mode === "am-envelope") {
    ensureFinite(input.maximumEnvelopeVoltage, "Maximum envelope voltage");
    ensureFinite(input.minimumEnvelopeVoltage, "Minimum envelope voltage");

    if (input.maximumEnvelopeVoltage <= 0 || input.minimumEnvelopeVoltage < 0) {
      throw new Error("AM envelope voltages must be non-negative, with maximum voltage positive.");
    }

    if (input.maximumEnvelopeVoltage <= input.minimumEnvelopeVoltage) {
      throw new Error("Maximum envelope voltage must be greater than minimum envelope voltage.");
    }

    const modulationIndex =
      (input.maximumEnvelopeVoltage - input.minimumEnvelopeVoltage) /
      (input.maximumEnvelopeVoltage + input.minimumEnvelopeVoltage);

    return {
      mode: input.mode,
      maximumEnvelopeVoltage: input.maximumEnvelopeVoltage,
      minimumEnvelopeVoltage: input.minimumEnvelopeVoltage,
      modulationIndex,
      modulationPercent: modulationIndex * 100,
      totalPowerRatioToCarrier: 1 + (modulationIndex * modulationIndex) / 2,
      sidebandPowerRatioToCarrier: (modulationIndex * modulationIndex) / 2,
      overmodulated: modulationIndex > 1,
    };
  }

  ensureFinite(input.peakFrequencyDeviationHz, "Peak frequency deviation");
  ensureFinite(input.modulatingFrequencyHz, "Modulating frequency");

  if (input.peakFrequencyDeviationHz <= 0) {
    throw new Error("Peak frequency deviation must be positive.");
  }

  if (input.modulatingFrequencyHz <= 0) {
    throw new Error("Modulating frequency must be positive.");
  }

  const modulationIndex = input.peakFrequencyDeviationHz / input.modulatingFrequencyHz;
  const carsonBandwidthHz = 2 * (input.peakFrequencyDeviationHz + input.modulatingFrequencyHz);

  return {
    mode: input.mode,
    peakFrequencyDeviationHz: input.peakFrequencyDeviationHz,
    modulatingFrequencyHz: input.modulatingFrequencyHz,
    modulationIndex,
    carsonBandwidthHz,
    carsonBandwidthKhz: carsonBandwidthHz / 1000,
    narrowband: modulationIndex < 1,
  };
}

export const modulationIndexCalculatorTools: ToolManifest = {
  toolKey: "modulation-index",
  tags: ["communications", "modulation", "am", "fm", "carson-bandwidth"],
  operations: [
    {
      operation: "calculateModulationIndex",
      description: "Calculate AM envelope modulation index or FM modulation index and Carson bandwidth.",
      inputSchema: z.discriminatedUnion("mode", [
        z.object({
          mode: z.literal("am-envelope"),
          maximumEnvelopeVoltage: z.number().positive(),
          minimumEnvelopeVoltage: z.number().min(0),
        }),
        z.object({
          mode: z.literal("fm-carson"),
          peakFrequencyDeviationHz: z.number().positive(),
          modulatingFrequencyHz: z.number().positive(),
        }),
      ]),
      execute: (input) => calculateModulationIndex(input),
    },
  ],
};
