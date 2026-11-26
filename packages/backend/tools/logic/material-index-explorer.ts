import { z } from "zod";
import type { ToolManifest } from "../types";

export type MaterialIndexObjective =
  | "tension-stiffness"
  | "beam-stiffness"
  | "plate-stiffness"
  | "tension-strength"
  | "beam-strength";

export type MaterialCandidate = {
  name: string;
  densityKgM3: number;
  elasticModulusGpa: number;
  yieldStrengthMpa: number;
  costUsdPerKg?: number;
};

export type MaterialIndexResult = {
  objective: MaterialIndexObjective;
  objectiveLabel: string;
  lengthM: number;
  axialLoadN: number;
  axialStiffnessNPerM: number;
  bestMaterialName: string;
  rankedMaterials: MaterialIndexRow[];
};

export type MaterialIndexRow = MaterialCandidate & {
  elasticModulusPa: number;
  yieldStrengthPa: number;
  specificStiffnessMNmPerKg: number;
  specificStrengthKNmPerKg: number;
  performanceIndex: number;
  normalizedPerformance: number;
  relativeMassForObjective: number;
  costAdjustedIndex: number | null;
  stiffnessLimitedAreaMm2: number;
  stiffnessLimitedMassKg: number;
  strengthLimitedAreaMm2: number;
  strengthLimitedMassKg: number;
  governingTieMassKg: number;
  governingMode: "stiffness" | "strength";
};

export const MATERIAL_INDEX_LIBRARY: MaterialCandidate[] = [
  { name: "CFRP unidirectional", densityKgM3: 1600, elasticModulusGpa: 135, yieldStrengthMpa: 1500, costUsdPerKg: 80 },
  { name: "CFRP quasi-isotropic", densityKgM3: 1600, elasticModulusGpa: 70, yieldStrengthMpa: 600, costUsdPerKg: 60 },
  { name: "Aluminum 7075-T6", densityKgM3: 2810, elasticModulusGpa: 71.7, yieldStrengthMpa: 503, costUsdPerKg: 6 },
  { name: "Aluminum 6061-T6", densityKgM3: 2700, elasticModulusGpa: 68.9, yieldStrengthMpa: 276, costUsdPerKg: 4.5 },
  { name: "Titanium Ti-6Al-4V", densityKgM3: 4430, elasticModulusGpa: 114, yieldStrengthMpa: 880, costUsdPerKg: 35 },
  { name: "Magnesium AZ31B", densityKgM3: 1770, elasticModulusGpa: 45, yieldStrengthMpa: 200, costUsdPerKg: 5.5 },
  { name: "GFRP laminate", densityKgM3: 1900, elasticModulusGpa: 25, yieldStrengthMpa: 300, costUsdPerKg: 12 },
  { name: "Steel 4130", densityKgM3: 7850, elasticModulusGpa: 205, yieldStrengthMpa: 435, costUsdPerKg: 2.5 },
  { name: "Inconel 718", densityKgM3: 8190, elasticModulusGpa: 200, yieldStrengthMpa: 1030, costUsdPerKg: 45 },
];

const objectiveLabels: Record<MaterialIndexObjective, string> = {
  "tension-stiffness": "Stiff tension member, E/rho",
  "beam-stiffness": "Stiff beam in bending, sqrt(E)/rho",
  "plate-stiffness": "Stiff panel or plate, cbrt(E)/rho",
  "tension-strength": "Strength-limited tie, sigma/rho",
  "beam-strength": "Strength-limited beam, sigma^(2/3)/rho",
};

const finitePositive = (value: number, label: string) => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
};

const getPerformanceIndex = (material: MaterialCandidate, objective: MaterialIndexObjective) => {
  const elasticModulusPa = material.elasticModulusGpa * 1e9;
  const yieldStrengthPa = material.yieldStrengthMpa * 1e6;

  switch (objective) {
    case "tension-stiffness":
      return elasticModulusPa / material.densityKgM3;
    case "beam-stiffness":
      return Math.sqrt(elasticModulusPa) / material.densityKgM3;
    case "plate-stiffness":
      return Math.cbrt(elasticModulusPa) / material.densityKgM3;
    case "tension-strength":
      return yieldStrengthPa / material.densityKgM3;
    case "beam-strength":
      return yieldStrengthPa ** (2 / 3) / material.densityKgM3;
  }
};

export function calculateMaterialIndexExplorer(input: {
  objective?: MaterialIndexObjective;
  materials?: MaterialCandidate[];
  lengthM?: number;
  axialLoadN?: number;
  axialStiffnessNPerM?: number;
}): MaterialIndexResult {
  const objective = input.objective ?? "tension-stiffness";
  const materials = input.materials ?? MATERIAL_INDEX_LIBRARY;
  const lengthM = input.lengthM ?? 1;
  const axialLoadN = input.axialLoadN ?? 10000;
  const axialStiffnessNPerM = input.axialStiffnessNPerM ?? 20_000_000;

  finitePositive(lengthM, "Length");
  finitePositive(axialLoadN, "Axial load");
  finitePositive(axialStiffnessNPerM, "Axial stiffness");

  if (materials.length < 2) {
    throw new Error("At least two materials are required for comparison.");
  }

  for (const material of materials) {
    if (material.name.trim().length === 0) {
      throw new Error("Material names cannot be empty.");
    }

    finitePositive(material.densityKgM3, `${material.name} density`);
    finitePositive(material.elasticModulusGpa, `${material.name} elastic modulus`);
    finitePositive(material.yieldStrengthMpa, `${material.name} yield strength`);

    if (material.costUsdPerKg !== undefined) {
      finitePositive(material.costUsdPerKg, `${material.name} cost`);
    }
  }

  const rows = materials.map((material) => {
    const elasticModulusPa = material.elasticModulusGpa * 1e9;
    const yieldStrengthPa = material.yieldStrengthMpa * 1e6;
    const performanceIndex = getPerformanceIndex(material, objective);
    const stiffnessLimitedAreaM2 = (axialStiffnessNPerM * lengthM) / elasticModulusPa;
    const strengthLimitedAreaM2 = axialLoadN / yieldStrengthPa;
    const stiffnessLimitedMassKg = material.densityKgM3 * stiffnessLimitedAreaM2 * lengthM;
    const strengthLimitedMassKg = material.densityKgM3 * strengthLimitedAreaM2 * lengthM;
    const governingMode: "stiffness" | "strength" =
      stiffnessLimitedMassKg >= strengthLimitedMassKg ? "stiffness" : "strength";

    return {
      ...material,
      elasticModulusPa,
      yieldStrengthPa,
      specificStiffnessMNmPerKg: elasticModulusPa / material.densityKgM3 / 1e6,
      specificStrengthKNmPerKg: yieldStrengthPa / material.densityKgM3 / 1000,
      performanceIndex,
      normalizedPerformance: 0,
      relativeMassForObjective: 0,
      costAdjustedIndex: material.costUsdPerKg === undefined ? null : performanceIndex / material.costUsdPerKg,
      stiffnessLimitedAreaMm2: stiffnessLimitedAreaM2 * 1e6,
      stiffnessLimitedMassKg,
      strengthLimitedAreaMm2: strengthLimitedAreaM2 * 1e6,
      strengthLimitedMassKg,
      governingTieMassKg: Math.max(stiffnessLimitedMassKg, strengthLimitedMassKg),
      governingMode,
    };
  });

  const bestIndex = Math.max(...rows.map((row) => row.performanceIndex));
  const rankedMaterials = rows
    .map((row) => ({
      ...row,
      normalizedPerformance: row.performanceIndex / bestIndex,
      relativeMassForObjective: bestIndex / row.performanceIndex,
    }))
    .sort((a, b) => b.performanceIndex - a.performanceIndex);

  return {
    objective,
    objectiveLabel: objectiveLabels[objective],
    lengthM,
    axialLoadN,
    axialStiffnessNPerM,
    // At least two inputs were validated above; mapping and sorting preserve their count.
    bestMaterialName: rankedMaterials[0]!.name,
    rankedMaterials,
  };
}

const materialSchema = z.object({
  name: z.string().trim().min(1),
  densityKgM3: z.number().positive(),
  elasticModulusGpa: z.number().positive(),
  yieldStrengthMpa: z.number().positive(),
  costUsdPerKg: z.number().positive().optional(),
});

export const materialIndexExplorerTools: ToolManifest = {
  toolKey: "material-index-explorer",
  tags: ["structures", "materials", "specific-stiffness", "specific-strength", "ashby", "e-rho"],
  operations: [
    {
      operation: "calculateMaterialIndexExplorer",
      description:
        "Rank aerospace materials by stiffness, strength, density, and optional cost-normalized material indices.",
      inputSchema: z.object({
        objective: z
          .enum(["tension-stiffness", "beam-stiffness", "plate-stiffness", "tension-strength", "beam-strength"])
          .optional(),
        materials: z.array(materialSchema).min(2).optional(),
        lengthM: z.number().positive().optional(),
        axialLoadN: z.number().positive().optional(),
        axialStiffnessNPerM: z.number().positive().optional(),
      }),
      execute: (input) => calculateMaterialIndexExplorer(input),
    },
  ],
};
