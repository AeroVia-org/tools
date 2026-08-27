import { z } from "zod";
import type { ToolManifest } from "../types";

export type BeamLoadCase = "center-point-load" | "uniform-load";

export interface BeamDiagramPoint {
  xOverL: number;
  shearN: number;
  momentNm: number;
  deflectionM: number;
}

export interface BeamBendingResult {
  loadCase: BeamLoadCase;
  elasticModulusGpa: number;
  areaMomentOfInertiaM4: number;
  spanM: number;
  pointLoadN?: number;
  uniformLoadNPerM?: number;
  leftReactionN: number;
  rightReactionN: number;
  maxShearN: number;
  maxMomentNm: number;
  maxDeflectionM: number;
  maxDeflectionMm: number;
  stiffnessParameterNm2: number;
  diagramPoints: BeamDiagramPoint[];
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

const sampleDiagram = (input: {
  loadCase: BeamLoadCase;
  spanM: number;
  pointLoadN?: number;
  uniformLoadNPerM?: number;
  elasticModulusPa: number;
  areaMomentOfInertiaM4: number;
}): BeamDiagramPoint[] => {
  const points: BeamDiagramPoint[] = [];
  const samples = 41;
  const ei = input.elasticModulusPa * input.areaMomentOfInertiaM4;

  for (let index = 0; index < samples; index += 1) {
    const xOverL = index / (samples - 1);
    const x = xOverL * input.spanM;

    if (input.loadCase === "center-point-load") {
      const pointLoadN = input.pointLoadN ?? 0;
      const distanceFromNearestSupport = Math.min(x, input.spanM - x);
      const shearN = x < input.spanM / 2 ? pointLoadN / 2 : x > input.spanM / 2 ? -pointLoadN / 2 : 0;
      const momentNm = (pointLoadN * distanceFromNearestSupport) / 2;
      const deflectionM =
        (pointLoadN *
          distanceFromNearestSupport *
          (3 * input.spanM * input.spanM - 4 * distanceFromNearestSupport ** 2)) /
        (48 * ei);

      points.push({ xOverL, shearN, momentNm, deflectionM });
      continue;
    }

    const uniformLoadNPerM = input.uniformLoadNPerM ?? 0;
    const shearN = uniformLoadNPerM * (input.spanM / 2 - x);
    const momentNm = (uniformLoadNPerM * x * (input.spanM - x)) / 2;
    const deflectionM = (uniformLoadNPerM * x * (input.spanM ** 3 - 2 * input.spanM * x * x + x ** 3)) / (24 * ei);

    points.push({ xOverL, shearN, momentNm, deflectionM });
  }

  return points;
};

export function calculateBeamBendingDeflection(input: {
  loadCase: BeamLoadCase;
  elasticModulusGpa: number;
  areaMomentOfInertiaM4: number;
  spanM: number;
  pointLoadN?: number;
  uniformLoadNPerM?: number;
}): BeamBendingResult {
  ensureFinite(input.elasticModulusGpa, "Elastic modulus");
  ensureFinite(input.areaMomentOfInertiaM4, "Area moment of inertia");
  ensureFinite(input.spanM, "Span");

  if (input.elasticModulusGpa <= 0) {
    throw new Error("Elastic modulus must be positive.");
  }

  if (input.areaMomentOfInertiaM4 <= 0) {
    throw new Error("Area moment of inertia must be positive.");
  }

  if (input.spanM <= 0) {
    throw new Error("Span must be positive.");
  }

  const elasticModulusPa = input.elasticModulusGpa * 1e9;
  const stiffnessParameterNm2 = elasticModulusPa * input.areaMomentOfInertiaM4;

  if (input.loadCase === "center-point-load") {
    const pointLoadN = input.pointLoadN ?? Number.NaN;
    ensureFinite(pointLoadN, "Point load");

    if (pointLoadN <= 0) {
      throw new Error("Point load must be positive.");
    }

    const leftReactionN = pointLoadN / 2;
    const rightReactionN = pointLoadN / 2;
    const maxShearN = pointLoadN / 2;
    const maxMomentNm = (pointLoadN * input.spanM) / 4;
    const maxDeflectionM = (pointLoadN * input.spanM ** 3) / (48 * stiffnessParameterNm2);

    return {
      loadCase: input.loadCase,
      elasticModulusGpa: input.elasticModulusGpa,
      areaMomentOfInertiaM4: input.areaMomentOfInertiaM4,
      spanM: input.spanM,
      pointLoadN,
      leftReactionN,
      rightReactionN,
      maxShearN,
      maxMomentNm,
      maxDeflectionM,
      maxDeflectionMm: maxDeflectionM * 1000,
      stiffnessParameterNm2,
      diagramPoints: sampleDiagram({
        loadCase: input.loadCase,
        spanM: input.spanM,
        pointLoadN,
        elasticModulusPa,
        areaMomentOfInertiaM4: input.areaMomentOfInertiaM4,
      }),
    };
  }

  const uniformLoadNPerM = input.uniformLoadNPerM ?? Number.NaN;
  ensureFinite(uniformLoadNPerM, "Uniform load");

  if (uniformLoadNPerM <= 0) {
    throw new Error("Uniform load must be positive.");
  }

  const leftReactionN = (uniformLoadNPerM * input.spanM) / 2;
  const rightReactionN = leftReactionN;
  const maxShearN = leftReactionN;
  const maxMomentNm = (uniformLoadNPerM * input.spanM ** 2) / 8;
  const maxDeflectionM = (5 * uniformLoadNPerM * input.spanM ** 4) / (384 * stiffnessParameterNm2);

  return {
    loadCase: input.loadCase,
    elasticModulusGpa: input.elasticModulusGpa,
    areaMomentOfInertiaM4: input.areaMomentOfInertiaM4,
    spanM: input.spanM,
    uniformLoadNPerM,
    leftReactionN,
    rightReactionN,
    maxShearN,
    maxMomentNm,
    maxDeflectionM,
    maxDeflectionMm: maxDeflectionM * 1000,
    stiffnessParameterNm2,
    diagramPoints: sampleDiagram({
      loadCase: input.loadCase,
      spanM: input.spanM,
      uniformLoadNPerM,
      elasticModulusPa,
      areaMomentOfInertiaM4: input.areaMomentOfInertiaM4,
    }),
  };
}

export const beamBendingDeflectionTools: ToolManifest = {
  toolKey: "beam-bending-deflection",
  tags: ["structures", "beam", "bending", "deflection", "shear", "moment"],
  operations: [
    {
      operation: "calculateBeamBendingDeflection",
      description:
        "Calculate reactions, peak shear, peak bending moment, and maximum deflection for a simply supported beam.",
      inputSchema: z.discriminatedUnion("loadCase", [
        z.object({
          loadCase: z.literal("center-point-load"),
          elasticModulusGpa: z.number().positive(),
          areaMomentOfInertiaM4: z.number().positive(),
          spanM: z.number().positive(),
          pointLoadN: z.number().positive(),
        }),
        z.object({
          loadCase: z.literal("uniform-load"),
          elasticModulusGpa: z.number().positive(),
          areaMomentOfInertiaM4: z.number().positive(),
          spanM: z.number().positive(),
          uniformLoadNPerM: z.number().positive(),
        }),
      ]),
      execute: (input) => calculateBeamBendingDeflection(input),
    },
  ],
};
