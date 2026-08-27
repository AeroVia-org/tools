import { z } from "zod";
import type { ToolManifest } from "../types";

export interface PlateBucklingCalculatorResult {
  bucklingCoefficient: number;
  elasticModulusGpa: number;
  poissonRatio: number;
  thicknessMm: number;
  plateWidthMm: number;
  thicknessToWidthRatio: number;
  slendernessRatio: number;
  plateFlexuralRigidityNm: number;
  criticalStressMpa: number;
  criticalLoadNPerMm: number;
  criticalLoadNPerM: number;
  coefficientInterpretation: string;
}

export function calculatePlateBucklingCalculator(input: {
  bucklingCoefficient: number;
  elasticModulusGpa: number;
  poissonRatio: number;
  thicknessMm: number;
  plateWidthMm: number;
}): PlateBucklingCalculatorResult {
  if (!Number.isFinite(input.bucklingCoefficient)) {
    throw new Error("Buckling coefficient must be finite.");
  }

  if (input.bucklingCoefficient <= 0) {
    throw new Error("Buckling coefficient must be greater than 0.");
  }

  if (!Number.isFinite(input.elasticModulusGpa)) {
    throw new Error("Elastic modulus must be finite.");
  }

  if (input.elasticModulusGpa <= 0) {
    throw new Error("Elastic modulus must be greater than 0.");
  }

  if (!Number.isFinite(input.poissonRatio)) {
    throw new Error("Poisson ratio must be finite.");
  }

  if (input.poissonRatio <= -1) {
    throw new Error("Poisson ratio must be greater than -1.");
  }

  if (input.poissonRatio >= 0.5) {
    throw new Error("Poisson ratio must be less than 0.5.");
  }

  if (!Number.isFinite(input.thicknessMm)) {
    throw new Error("Plate thickness must be finite.");
  }

  if (input.thicknessMm <= 0) {
    throw new Error("Plate thickness must be greater than 0.");
  }

  if (!Number.isFinite(input.plateWidthMm)) {
    throw new Error("Plate width must be finite.");
  }

  if (input.plateWidthMm <= 0) {
    throw new Error("Plate width must be greater than 0.");
  }

  const thicknessM = input.thicknessMm / 1000;
  const widthM = input.plateWidthMm / 1000;
  const plateFlexuralRigidityNm =
    (input.elasticModulusGpa * 1e9 * thicknessM ** 3) / (12 * (1 - input.poissonRatio ** 2));
  const criticalStressPa =
    ((input.bucklingCoefficient * Math.PI ** 2 * input.elasticModulusGpa * 1e9) /
      (12 * (1 - input.poissonRatio ** 2))) *
    (thicknessM / widthM) ** 2;
  const criticalStressMpa = criticalStressPa / 1e6;
  const criticalLoadNPerM = criticalStressPa * thicknessM;
  const coefficientInterpretation =
    Math.abs(input.bucklingCoefficient - 4) < 0.005
      ? "long simply supported plate in longitudinal compression"
      : Math.abs(input.bucklingCoefficient - 1) < 0.005
        ? "long simply supported plate in transverse compression"
        : Math.abs(input.bucklingCoefficient - 5.35) < 0.005
          ? "long simply supported plate in shear"
          : "user-specified plate buckling coefficient";

  return {
    bucklingCoefficient: input.bucklingCoefficient,
    elasticModulusGpa: input.elasticModulusGpa,
    poissonRatio: input.poissonRatio,
    thicknessMm: input.thicknessMm,
    plateWidthMm: input.plateWidthMm,
    thicknessToWidthRatio: input.thicknessMm / input.plateWidthMm,
    slendernessRatio: input.plateWidthMm / input.thicknessMm,
    plateFlexuralRigidityNm,
    criticalStressMpa,
    criticalLoadNPerMm: criticalStressMpa * input.thicknessMm,
    criticalLoadNPerM,
    coefficientInterpretation,
  };
}

export const plateBucklingCalculatorTools: ToolManifest = {
  toolKey: "plate-buckling",
  tags: ["structures", "buckling", "plate"],
  operations: [
    {
      operation: "calculatePlateBucklingCalculator",
      description: "Estimate elastic local buckling stress for a thin rectangular plate.",
      inputSchema: z.object({
        bucklingCoefficient: z.number().finite().gt(0),
        elasticModulusGpa: z.number().finite().gt(0),
        poissonRatio: z.number().finite().gt(-1).lt(0.5),
        thicknessMm: z.number().finite().gt(0),
        plateWidthMm: z.number().finite().gt(0),
      }),
      execute: (input) => calculatePlateBucklingCalculator(input),
    },
  ],
};
