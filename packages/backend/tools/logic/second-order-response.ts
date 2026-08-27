import { z } from "zod";
import type { ToolManifest } from "../types";

export interface SecondOrderResponseCalculatorResult {
  naturalFrequencyRadS: number;
  dampingRatio: number;
  settlingBandPercent: number;
  settlingBandFraction: number;
  dampingRegime: "underdamped" | "critical" | "overdamped";
  decayRatePerS: number;
  timeConstantS: number;
  dampedNaturalFrequencyRadS: number | null;
  percentOvershoot: number;
  peakTimeS: number | null;
  peakResponse: number | null;
  settlingTimeS: number;
  responseAtSettlingTime: number;
  responseSamples: Array<{
    timeS: number;
    response: number;
    upperEnvelope: number | null;
    lowerEnvelope: number | null;
  }>;
}

export function calculateSecondOrderResponseCalculator(input: {
  naturalFrequencyRadS: number;
  dampingRatio: number;
  settlingBandPercent: number;
}): SecondOrderResponseCalculatorResult {
  if (!Number.isFinite(input.naturalFrequencyRadS)) {
    throw new Error("Natural frequency must be finite.");
  }

  if (input.naturalFrequencyRadS <= 0) {
    throw new Error("Natural frequency must be greater than 0.");
  }

  if (!Number.isFinite(input.dampingRatio)) {
    throw new Error("Damping ratio must be finite.");
  }

  if (input.dampingRatio <= 0) {
    throw new Error("Damping ratio must be greater than 0.");
  }

  if (!Number.isFinite(input.settlingBandPercent)) {
    throw new Error("Settling band must be finite.");
  }

  if (input.settlingBandPercent <= 0) {
    throw new Error("Settling band must be greater than 0.");
  }

  if (input.settlingBandPercent >= 100) {
    throw new Error("Settling band must be less than 100.");
  }

  const underdamped = input.dampingRatio < 1;
  const dampingRegime = underdamped ? "underdamped" : input.dampingRatio === 1 ? "critical" : "overdamped";
  const settlingBandFraction = input.settlingBandPercent / 100;
  const decayRatePerS = input.dampingRatio * input.naturalFrequencyRadS;
  const timeConstantS = 1 / decayRatePerS;
  const dampedNaturalFrequencyRadS = underdamped
    ? input.naturalFrequencyRadS * Math.sqrt(1 - input.dampingRatio ** 2)
    : null;
  const percentOvershoot = underdamped
    ? Math.exp((-input.dampingRatio * Math.PI) / Math.sqrt(1 - input.dampingRatio ** 2)) * 100
    : 0;
  const peakTimeS = dampedNaturalFrequencyRadS === null ? null : Math.PI / dampedNaturalFrequencyRadS;
  const peakResponse = underdamped ? 1 + percentOvershoot / 100 : null;
  const settlingTimeS = -Math.log(settlingBandFraction) / decayRatePerS;
  const timeEndS = Math.max(settlingTimeS * 1.35, (peakTimeS ?? timeConstantS) * 3.2, timeConstantS * 7);
  const responseAtSettlingTime = calculateUnitStepResponse({
    timeS: settlingTimeS,
    naturalFrequencyRadS: input.naturalFrequencyRadS,
    dampingRatio: input.dampingRatio,
  });
  const responseSamples = Array.from({ length: 81 }, (_, index) => {
    const timeS = (index / 80) * timeEndS;
    const response = calculateUnitStepResponse({
      timeS,
      naturalFrequencyRadS: input.naturalFrequencyRadS,
      dampingRatio: input.dampingRatio,
    });
    const envelope = underdamped ? Math.exp(-decayRatePerS * timeS) : null;

    return {
      timeS,
      response,
      upperEnvelope: envelope === null ? null : 1 + envelope,
      lowerEnvelope: envelope === null ? null : 1 - envelope,
    };
  });

  return {
    naturalFrequencyRadS: input.naturalFrequencyRadS,
    dampingRatio: input.dampingRatio,
    settlingBandPercent: input.settlingBandPercent,
    settlingBandFraction,
    dampingRegime,
    decayRatePerS,
    timeConstantS,
    dampedNaturalFrequencyRadS,
    percentOvershoot,
    peakTimeS,
    peakResponse,
    settlingTimeS,
    responseAtSettlingTime,
    responseSamples,
  };
}

function calculateUnitStepResponse(input: {
  timeS: number;
  naturalFrequencyRadS: number;
  dampingRatio: number;
}): number {
  if (input.dampingRatio < 1) {
    const dampedNaturalFrequencyRadS = input.naturalFrequencyRadS * Math.sqrt(1 - input.dampingRatio ** 2);
    const decay = Math.exp(-input.dampingRatio * input.naturalFrequencyRadS * input.timeS);
    const sineScale = input.dampingRatio / Math.sqrt(1 - input.dampingRatio ** 2);

    return (
      1 -
      decay *
        (Math.cos(dampedNaturalFrequencyRadS * input.timeS) +
          sineScale * Math.sin(dampedNaturalFrequencyRadS * input.timeS))
    );
  }

  if (input.dampingRatio === 1) {
    const normalizedTime = input.naturalFrequencyRadS * input.timeS;
    return 1 - Math.exp(-normalizedTime) * (1 + normalizedTime);
  }

  const poleGap = Math.sqrt(input.dampingRatio ** 2 - 1);
  const slowPole = -input.naturalFrequencyRadS * (input.dampingRatio - poleGap);
  const fastPole = -input.naturalFrequencyRadS * (input.dampingRatio + poleGap);

  return (
    1 -
    (fastPole * Math.exp(slowPole * input.timeS) - slowPole * Math.exp(fastPole * input.timeS)) / (fastPole - slowPole)
  );
}

export const secondOrderResponseCalculatorTools: ToolManifest = {
  toolKey: "second-order-response",
  tags: ["controls", "dynamics", "second-order-response"],
  operations: [
    {
      operation: "calculateSecondOrderResponseCalculator",
      description:
        "Calculate damping ratio response metrics such as overshoot, settling time, and damped natural frequency.",
      inputSchema: z.object({
        naturalFrequencyRadS: z.number().finite().gt(0),
        dampingRatio: z.number().finite().gt(0),
        settlingBandPercent: z.number().finite().gt(0).lt(100),
      }),
      execute: (input) => calculateSecondOrderResponseCalculator(input),
    },
  ],
};
