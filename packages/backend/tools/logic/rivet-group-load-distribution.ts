import { z } from "zod";
import type { ToolManifest } from "../types";

export interface RivetGroupLoadDistributionResult {
  appliedShearN: number;
  appliedMomentNm: number;
  fastenerCount: number;
  groupRadiusMm: number;
  groupRadiusM: number;
  sumRadiusSquaredM2: number;
  directShearPerFastenerN: number;
  momentShearPerFastenerN: number;
  resultantShearPerFastenerN: number;
  conservativeMaxShearPerFastenerN: number;
  minimumVectorShearPerFastenerN: number;
  momentToDirectShearRatio: number | null;
  loadEccentricityM: number | null;
  governingMode: "direct-dominated" | "moment-dominated" | "balanced";
  fastenerLoadSamples: Array<{
    index: number;
    angleDeg: number;
    xNormalized: number;
    yNormalized: number;
    momentShearXComponentN: number;
    momentShearYComponentN: number;
    directShearYComponentN: number;
    resultantShearN: number;
    resultantRatioToMax: number;
  }>;
}

export function calculateRivetGroupLoadDistribution(input: {
  appliedShearN: number;
  appliedMomentNm: number;
  fastenerCount: number;
  groupRadiusMm: number;
}): RivetGroupLoadDistributionResult {
  if (!Number.isFinite(input.appliedShearN)) {
    throw new Error("Applied shear must be finite.");
  }

  if (!Number.isFinite(input.appliedMomentNm)) {
    throw new Error("Applied moment must be finite.");
  }

  if (!Number.isFinite(input.fastenerCount)) {
    throw new Error("Fastener count must be finite.");
  }

  if (!Number.isInteger(input.fastenerCount)) {
    throw new Error("Fastener count must be an integer.");
  }

  if (input.fastenerCount <= 1) {
    throw new Error("Fastener count must be greater than 1.");
  }

  if (!Number.isFinite(input.groupRadiusMm)) {
    throw new Error("Group radius must be finite.");
  }

  if (input.groupRadiusMm <= 0) {
    throw new Error("Group radius must be greater than 0.");
  }

  const groupRadiusM = input.groupRadiusMm / 1000;
  const sumRadiusSquaredM2 = input.fastenerCount * groupRadiusM ** 2;
  const directShearPerFastenerN = Math.abs(input.appliedShearN) / input.fastenerCount;
  const momentShearPerFastenerN = (Math.abs(input.appliedMomentNm) * groupRadiusM) / sumRadiusSquaredM2;
  const resultantShearPerFastenerN = Math.sqrt(directShearPerFastenerN ** 2 + momentShearPerFastenerN ** 2);
  const conservativeMaxShearPerFastenerN = directShearPerFastenerN + momentShearPerFastenerN;
  const minimumVectorShearPerFastenerN = Math.abs(directShearPerFastenerN - momentShearPerFastenerN);
  const momentToDirectShearRatio =
    directShearPerFastenerN === 0 ? null : momentShearPerFastenerN / directShearPerFastenerN;
  const loadEccentricityM =
    Math.abs(input.appliedShearN) === 0 ? null : Math.abs(input.appliedMomentNm / input.appliedShearN);
  const governingMode =
    Math.abs(momentShearPerFastenerN - directShearPerFastenerN) / Math.max(directShearPerFastenerN, 1) < 0.05
      ? "balanced"
      : momentShearPerFastenerN > directShearPerFastenerN
        ? "moment-dominated"
        : "direct-dominated";
  const sampleCount = Math.min(input.fastenerCount, 24);
  const momentSign = input.appliedMomentNm >= 0 ? 1 : -1;
  const fastenerLoadSamples = Array.from({ length: sampleCount }, (_, index) => {
    const angleRad = (index / sampleCount) * Math.PI * 2;
    const xNormalized = Math.cos(angleRad);
    const yNormalized = Math.sin(angleRad);
    const momentShearXComponentN = -momentSign * yNormalized * momentShearPerFastenerN;
    const momentShearYComponentN = momentSign * xNormalized * momentShearPerFastenerN;
    const directShearYComponentN = directShearPerFastenerN;
    const resultantShearN = Math.sqrt(
      momentShearXComponentN ** 2 + (directShearYComponentN + momentShearYComponentN) ** 2,
    );

    return {
      index,
      angleDeg: (angleRad * 180) / Math.PI,
      xNormalized,
      yNormalized,
      momentShearXComponentN,
      momentShearYComponentN,
      directShearYComponentN,
      resultantShearN,
      resultantRatioToMax:
        conservativeMaxShearPerFastenerN === 0 ? 0 : resultantShearN / conservativeMaxShearPerFastenerN,
    };
  });

  return {
    appliedShearN: input.appliedShearN,
    appliedMomentNm: input.appliedMomentNm,
    fastenerCount: input.fastenerCount,
    groupRadiusMm: input.groupRadiusMm,
    groupRadiusM,
    sumRadiusSquaredM2,
    directShearPerFastenerN,
    momentShearPerFastenerN,
    resultantShearPerFastenerN,
    conservativeMaxShearPerFastenerN,
    minimumVectorShearPerFastenerN,
    momentToDirectShearRatio,
    loadEccentricityM,
    governingMode,
    fastenerLoadSamples,
  };
}

export const rivetGroupLoadDistributionTools: ToolManifest = {
  toolKey: "rivet-group-load-distribution",
  tags: ["structures", "fasteners", "rivet-group"],
  operations: [
    {
      operation: "calculateRivetGroupLoadDistribution",
      description: "Estimate direct and torsional shear per fastener for a circular rivet or bolt group.",
      inputSchema: z.object({
        appliedShearN: z.number().finite(),
        appliedMomentNm: z.number().finite(),
        fastenerCount: z.number().finite().int().gt(1),
        groupRadiusMm: z.number().finite().gt(0),
      }),
      execute: (input) => calculateRivetGroupLoadDistribution(input),
    },
  ],
};
