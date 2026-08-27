import { z } from "zod";
import type { ToolManifest } from "../types";

const REFERENCE_TEMPERATURE_K = 290;
const DB_PER_DECADE = 10;

export interface NoiseFigureStageInput {
  name?: string;
  noiseFigureDb: number;
  gainDb: number;
}

export interface NoiseFigureStageResult {
  name: string;
  noiseFigureDb: number;
  noiseFactor: number;
  gainDb: number;
  gainLinear: number;
  cumulativeGainDb: number;
  cumulativeGainLinear: number;
  contributionToTotalNoiseFactor: number;
}

export interface CascadedNoiseFigureResult {
  stages: NoiseFigureStageResult[];
  totalNoiseFactor: number;
  totalNoiseFigureDb: number;
  totalGainDb: number;
  totalGainLinear: number;
  equivalentNoiseTemperatureK: number;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function dbToLinear(valueDb: number): number {
  ensureFinite(valueDb, "Decibel value");
  return 10 ** (valueDb / DB_PER_DECADE);
}

export function linearToDb(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error("Linear value must be positive and finite.");
  }

  return DB_PER_DECADE * Math.log10(value);
}

export function calculateCascadedNoiseFigure(input: { stages: NoiseFigureStageInput[] }): CascadedNoiseFigureResult {
  if (input.stages.length === 0) {
    throw new Error("At least one RF stage is required.");
  }

  let totalNoiseFactor = 0;
  let priorGainProduct = 1;
  let totalGainLinear = 1;

  const stages = input.stages.map((stage, index) => {
    ensureFinite(stage.noiseFigureDb, `Stage ${index + 1} noise figure`);
    ensureFinite(stage.gainDb, `Stage ${index + 1} gain`);

    if (stage.noiseFigureDb < 0) {
      throw new Error(`Stage ${index + 1} noise figure must be non-negative.`);
    }

    const noiseFactor = dbToLinear(stage.noiseFigureDb);
    const gainLinear = dbToLinear(stage.gainDb);
    const contributionToTotalNoiseFactor = index === 0 ? noiseFactor : (noiseFactor - 1) / priorGainProduct;

    totalNoiseFactor += contributionToTotalNoiseFactor;
    totalGainLinear *= gainLinear;
    priorGainProduct *= gainLinear;

    return {
      name: stage.name?.trim() || `Stage ${index + 1}`,
      noiseFigureDb: stage.noiseFigureDb,
      noiseFactor,
      gainDb: stage.gainDb,
      gainLinear,
      cumulativeGainDb: linearToDb(totalGainLinear),
      cumulativeGainLinear: totalGainLinear,
      contributionToTotalNoiseFactor,
    };
  });

  return {
    stages,
    totalNoiseFactor,
    totalNoiseFigureDb: linearToDb(totalNoiseFactor),
    totalGainDb: linearToDb(totalGainLinear),
    totalGainLinear,
    equivalentNoiseTemperatureK: (totalNoiseFactor - 1) * REFERENCE_TEMPERATURE_K,
  };
}

export const noiseFigureCalculatorTools: ToolManifest = {
  toolKey: "noise-figure",
  tags: ["communications", "rf", "receiver", "noise", "link-budget"],
  operations: [
    {
      operation: "calculateCascadedNoiseFigure",
      description: "Calculate cascaded RF receiver noise figure using Friis' noise-factor equation.",
      inputSchema: z.object({
        stages: z
          .array(
            z.object({
              name: z.string().optional(),
              noiseFigureDb: z.number().min(0),
              gainDb: z.number(),
            }),
          )
          .min(1),
      }),
      execute: (input) => calculateCascadedNoiseFigure(input),
    },
  ],
};
