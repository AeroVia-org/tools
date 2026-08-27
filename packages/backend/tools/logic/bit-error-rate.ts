import { z } from "zod";
import type { ToolManifest } from "../types";

const MODULATION_VALUES = ["bpsk", "qpsk"] as const;

export type BerModulation = (typeof MODULATION_VALUES)[number];

export interface BitErrorRateResult {
  modulation: BerModulation;
  ebN0Db: number;
  ebN0Linear: number;
  bitErrorRate: number;
  symbolErrorRate: number;
  bitsPerSymbol: number;
  requiredBitsForOneExpectedError: number | null;
  isBelowNumericalFloor: boolean;
  curvePoints: Array<{
    ebN0Db: number;
    bitErrorRate: number;
  }>;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

const erfc = (x: number) => {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const polynomial =
    1.00002368 +
    t *
      (0.37409196 +
        t *
          (0.09678418 +
            t *
              (-0.18628806 +
                t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))));
  const approximation = t * Math.exp(-z * z - 1.26551223 + t * polynomial);

  return x >= 0 ? approximation : 2 - approximation;
};

export function calculateBitErrorRate(input: { modulation: BerModulation; ebN0Db: number }): BitErrorRateResult {
  ensureFinite(input.ebN0Db, "Eb/N0");

  if (!MODULATION_VALUES.includes(input.modulation)) {
    throw new Error("Modulation must be bpsk or qpsk.");
  }

  if (input.ebN0Db < -5 || input.ebN0Db > 30) {
    throw new Error("Eb/N0 must be between -5 dB and 30 dB for this educational AWGN calculator.");
  }

  const ebN0Linear = 10 ** (input.ebN0Db / 10);
  const bitErrorRate = 0.5 * erfc(Math.sqrt(ebN0Linear));
  const bitsPerSymbol = input.modulation === "bpsk" ? 1 : 2;
  const symbolErrorRate = input.modulation === "bpsk" ? bitErrorRate : 1 - (1 - bitErrorRate) ** bitsPerSymbol;
  const isBelowNumericalFloor = bitErrorRate === 0;
  const curvePoints = Array.from({ length: 36 }, (_, index) => {
    const ebN0Db = -5 + index;
    const curveEbN0Linear = 10 ** (ebN0Db / 10);

    return {
      ebN0Db,
      bitErrorRate: 0.5 * erfc(Math.sqrt(curveEbN0Linear)),
    };
  });

  return {
    modulation: input.modulation,
    ebN0Db: input.ebN0Db,
    ebN0Linear,
    bitErrorRate,
    symbolErrorRate,
    bitsPerSymbol,
    requiredBitsForOneExpectedError: isBelowNumericalFloor ? null : 1 / bitErrorRate,
    isBelowNumericalFloor,
    curvePoints,
  };
}

export const bitErrorRateCalculatorTools: ToolManifest = {
  toolKey: "bit-error-rate",
  tags: ["communications", "ber", "bpsk", "qpsk", "awgn", "eb-n0"],
  operations: [
    {
      operation: "calculateBitErrorRate",
      description: "Calculate coherent BPSK/QPSK bit error rate in AWGN from Eb/N0.",
      inputSchema: z.object({
        modulation: z.enum(MODULATION_VALUES),
        ebN0Db: z.number().min(-5).max(30),
      }),
      execute: (input) => calculateBitErrorRate(input),
    },
  ],
};
