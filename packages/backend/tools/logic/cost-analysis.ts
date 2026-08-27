import { z } from "zod";
import type { ToolManifest } from "../types";

export type CostAnalysisInput = {
  quantity: number;
  fixedToolingCostUsd: number;
  engineeringCostUsd?: number;
  materialCostPerUnitUsd: number;
  firstUnitLaborCostUsd: number;
  learningRatePercent?: number;
  batchSetupCostUsd?: number;
  batchSize?: number;
  scrapRatePercent?: number;
  targetUnitPriceUsd?: number;
  breakEvenMaxQuantity?: number;
};

export type CostSweepPoint = {
  quantity: number;
  totalCostUsd: number;
  averageUnitCostUsd: number;
  toolingAmortizationUsdPerUnit: number;
};

export type CostAnalysisResult = {
  quantity: number;
  effectiveBuildQuantity: number;
  fixedCostUsd: number;
  materialCostUsd: number;
  laborCostUsd: number;
  batchSetupCostUsd: number;
  totalCostUsd: number;
  recurringCostUsd: number;
  averageUnitCostUsd: number;
  recurringUnitCostUsd: number;
  toolingAmortizationUsdPerUnit: number;
  learningExponent: number;
  learningRatePercent: number;
  scrapRatePercent: number;
  targetUnitPriceUsd: number | null;
  revenueUsd: number | null;
  profitUsd: number | null;
  grossMarginPercent: number | null;
  breakEvenQuantity: number | null;
  quantitySweep: CostSweepPoint[];
};

const finiteNonNegative = (value: number, label: string) => {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a finite non-negative number.`);
  }
};

const finitePositive = (value: number, label: string) => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
};

const cumulativeLearningCost = (quantity: number, firstUnitCostUsd: number, learningRatePercent: number) => {
  if (firstUnitCostUsd === 0 || quantity === 0) return 0;
  if (learningRatePercent === 100) return firstUnitCostUsd * quantity;

  const learningRate = learningRatePercent / 100;
  const exponent = Math.log(learningRate) / Math.log(2);
  const wholeUnits = Math.floor(quantity);
  const fractionalUnit = quantity - wholeUnits;

  if (wholeUnits > 5000) {
    const integralEstimate = (wholeUnits ** (exponent + 1) - 1) / (exponent + 1) + 1;
    const fractionalEstimate = fractionalUnit > 0 ? (wholeUnits + 1) ** exponent * fractionalUnit : 0;
    return firstUnitCostUsd * (integralEstimate + fractionalEstimate);
  }

  let total = 0;

  for (let unit = 1; unit <= wholeUnits; unit += 1) {
    total += firstUnitCostUsd * unit ** exponent;
  }

  if (fractionalUnit > 0) {
    total += firstUnitCostUsd * (wholeUnits + 1) ** exponent * fractionalUnit;
  }

  return total;
};

const calculateAtQuantity = (
  quantity: number,
  input: Required<
    Pick<
      CostAnalysisInput,
      | "fixedToolingCostUsd"
      | "engineeringCostUsd"
      | "materialCostPerUnitUsd"
      | "firstUnitLaborCostUsd"
      | "learningRatePercent"
      | "batchSetupCostUsd"
      | "batchSize"
      | "scrapRatePercent"
    >
  >,
) => {
  const scrapMultiplier = 1 / (1 - input.scrapRatePercent / 100);
  const effectiveBuildQuantity = quantity * scrapMultiplier;
  const fixedCostUsd = input.fixedToolingCostUsd + input.engineeringCostUsd;
  const materialCostUsd = input.materialCostPerUnitUsd * effectiveBuildQuantity;
  const laborCostUsd = cumulativeLearningCost(
    effectiveBuildQuantity,
    input.firstUnitLaborCostUsd,
    input.learningRatePercent,
  );
  const batchCount = Math.ceil(effectiveBuildQuantity / input.batchSize);
  const totalBatchSetupCostUsd = batchCount * input.batchSetupCostUsd;
  const totalCostUsd = fixedCostUsd + materialCostUsd + laborCostUsd + totalBatchSetupCostUsd;

  return {
    effectiveBuildQuantity,
    fixedCostUsd,
    materialCostUsd,
    laborCostUsd,
    batchSetupCostUsd: totalBatchSetupCostUsd,
    totalCostUsd,
    recurringCostUsd: totalCostUsd - fixedCostUsd,
    averageUnitCostUsd: totalCostUsd / quantity,
    recurringUnitCostUsd: (totalCostUsd - fixedCostUsd) / quantity,
    toolingAmortizationUsdPerUnit: fixedCostUsd / quantity,
  };
};

const findBreakEvenQuantity = (
  targetUnitPriceUsd: number | undefined,
  maxQuantity: number,
  input: Parameters<typeof calculateAtQuantity>[1],
) => {
  if (targetUnitPriceUsd === undefined) return null;

  let previousQuantity = 0;
  for (let quantity = 1; quantity <= maxQuantity; quantity += 1) {
    const { totalCostUsd } = calculateAtQuantity(quantity, input);
    if (targetUnitPriceUsd * quantity >= totalCostUsd) {
      for (let exactQuantity = previousQuantity + 1; exactQuantity <= quantity; exactQuantity += 1) {
        const exactCost = calculateAtQuantity(exactQuantity, input);
        if (targetUnitPriceUsd * exactQuantity >= exactCost.totalCostUsd) {
          return exactQuantity;
        }
      }

      return quantity;
    }

    previousQuantity = quantity;

    if (quantity >= 1000) {
      quantity += Math.max(0, Math.floor(quantity * 0.04) - 1);
    }
  }

  return null;
};

export function calculateCostAnalysis(input: CostAnalysisInput): CostAnalysisResult {
  finitePositive(input.quantity, "Quantity");
  finiteNonNegative(input.fixedToolingCostUsd, "Fixed tooling cost");
  finiteNonNegative(input.materialCostPerUnitUsd, "Material cost per unit");
  finiteNonNegative(input.firstUnitLaborCostUsd, "First-unit labor cost");

  const engineeringCostUsd = input.engineeringCostUsd ?? 0;
  const learningRatePercent = input.learningRatePercent ?? 100;
  const batchSetupCostUsd = input.batchSetupCostUsd ?? 0;
  const batchSize = input.batchSize ?? input.quantity;
  const scrapRatePercent = input.scrapRatePercent ?? 0;
  const breakEvenMaxQuantity = input.breakEvenMaxQuantity ?? Math.min(1_000_000, Math.max(1000, input.quantity * 20));

  finiteNonNegative(engineeringCostUsd, "Engineering cost");
  finiteNonNegative(batchSetupCostUsd, "Batch setup cost");
  finitePositive(batchSize, "Batch size");
  finitePositive(breakEvenMaxQuantity, "Break-even maximum quantity");

  if (!Number.isInteger(input.quantity) || input.quantity > 1_000_000) {
    throw new Error("Quantity must be a whole number no more than 1,000,000 units.");
  }

  if (learningRatePercent <= 0 || learningRatePercent > 100) {
    throw new Error("Learning rate must be greater than 0 and no more than 100 percent.");
  }

  if (scrapRatePercent < 0 || scrapRatePercent >= 100) {
    throw new Error("Scrap rate must be at least 0 and less than 100 percent.");
  }

  if (input.targetUnitPriceUsd !== undefined) {
    finitePositive(input.targetUnitPriceUsd, "Target unit price");
  }

  const normalizedInput = {
    fixedToolingCostUsd: input.fixedToolingCostUsd,
    engineeringCostUsd,
    materialCostPerUnitUsd: input.materialCostPerUnitUsd,
    firstUnitLaborCostUsd: input.firstUnitLaborCostUsd,
    learningRatePercent,
    batchSetupCostUsd,
    batchSize,
    scrapRatePercent,
  };
  const quantity = Math.round(input.quantity);
  const cost = calculateAtQuantity(quantity, normalizedInput);
  const learningExponent = Math.log(learningRatePercent / 100) / Math.log(2);
  const breakEvenQuantity = findBreakEvenQuantity(
    input.targetUnitPriceUsd,
    Math.min(1_000_000, Math.round(breakEvenMaxQuantity)),
    normalizedInput,
  );
  const revenueUsd = input.targetUnitPriceUsd === undefined ? null : input.targetUnitPriceUsd * quantity;
  const profitUsd = revenueUsd === null ? null : revenueUsd - cost.totalCostUsd;
  const grossMarginPercent = revenueUsd === null || profitUsd === null ? null : (profitUsd / revenueUsd) * 100;
  const sweepQuantities = Array.from(
    new Set([1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, quantity, breakEvenQuantity ?? 0]),
  )
    .filter((item) => item > 0 && item <= 1_000_000)
    .sort((a, b) => a - b);

  return {
    quantity,
    ...cost,
    learningExponent,
    learningRatePercent,
    scrapRatePercent,
    targetUnitPriceUsd: input.targetUnitPriceUsd ?? null,
    revenueUsd,
    profitUsd,
    grossMarginPercent,
    breakEvenQuantity,
    quantitySweep: sweepQuantities.map((sweepQuantity) => {
      const sweepCost = calculateAtQuantity(sweepQuantity, normalizedInput);
      return {
        quantity: sweepQuantity,
        totalCostUsd: sweepCost.totalCostUsd,
        averageUnitCostUsd: sweepCost.averageUnitCostUsd,
        toolingAmortizationUsdPerUnit: sweepCost.toolingAmortizationUsdPerUnit,
      };
    }),
  };
}

export const costAnalysisTools: ToolManifest = {
  toolKey: "cost-analysis",
  tags: ["cost", "quantity", "manufacturing", "tooling", "learning-curve", "break-even"],
  operations: [
    {
      operation: "calculateCostAnalysis",
      description:
        "Estimate total cost, amortized unit cost, learning-curve labor cost, and break-even quantity for production runs.",
      inputSchema: z.object({
        quantity: z.number().positive(),
        fixedToolingCostUsd: z.number().min(0),
        engineeringCostUsd: z.number().min(0).optional(),
        materialCostPerUnitUsd: z.number().min(0),
        firstUnitLaborCostUsd: z.number().min(0),
        learningRatePercent: z.number().gt(0).max(100).optional(),
        batchSetupCostUsd: z.number().min(0).optional(),
        batchSize: z.number().positive().optional(),
        scrapRatePercent: z.number().min(0).lt(100).optional(),
        targetUnitPriceUsd: z.number().positive().optional(),
        breakEvenMaxQuantity: z.number().positive().optional(),
      }),
      execute: (input) => calculateCostAnalysis(input),
    },
  ],
};
