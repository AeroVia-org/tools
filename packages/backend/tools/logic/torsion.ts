import { z } from "zod";
import type { ToolManifest } from "../types";

export type TorsionSectionType = "solid-circular" | "hollow-circular";

export interface TorsionResult {
  sectionType: TorsionSectionType;
  torqueNm: number;
  lengthM: number;
  shearModulusGpa: number;
  outerDiameterM: number;
  innerDiameterM: number;
  polarMomentM4: number;
  outerRadiusM: number;
  maxShearStressPa: number;
  maxShearStressMpa: number;
  angleOfTwistRad: number;
  angleOfTwistDeg: number;
  torsionalStiffnessNmPerRad: number;
  shearStressSamples: Array<{
    radiusRatio: number;
    stressMpa: number;
  }>;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function calculateCircularShaftTorsion(input: {
  sectionType: TorsionSectionType;
  torqueNm: number;
  lengthM: number;
  shearModulusGpa: number;
  outerDiameterM: number;
  innerDiameterM?: number;
}): TorsionResult {
  ensureFinite(input.torqueNm, "Torque");
  ensureFinite(input.lengthM, "Length");
  ensureFinite(input.shearModulusGpa, "Shear modulus");
  ensureFinite(input.outerDiameterM, "Outer diameter");

  if (input.torqueNm <= 0) {
    throw new Error("Torque must be positive.");
  }

  if (input.lengthM <= 0) {
    throw new Error("Length must be positive.");
  }

  if (input.shearModulusGpa <= 0) {
    throw new Error("Shear modulus must be positive.");
  }

  if (input.outerDiameterM <= 0) {
    throw new Error("Outer diameter must be positive.");
  }

  const innerDiameterM = input.sectionType === "hollow-circular" ? (input.innerDiameterM ?? Number.NaN) : 0;

  if (input.sectionType === "hollow-circular") {
    ensureFinite(innerDiameterM, "Inner diameter");

    if (innerDiameterM <= 0) {
      throw new Error("Inner diameter must be positive for hollow shafts.");
    }

    if (innerDiameterM >= input.outerDiameterM) {
      throw new Error("Inner diameter must be smaller than outer diameter.");
    }
  }

  const outerRadiusM = input.outerDiameterM / 2;
  const polarMomentM4 =
    input.sectionType === "solid-circular"
      ? (Math.PI * input.outerDiameterM ** 4) / 32
      : (Math.PI * (input.outerDiameterM ** 4 - innerDiameterM ** 4)) / 32;
  const shearModulusPa = input.shearModulusGpa * 1e9;
  const maxShearStressPa = (input.torqueNm * outerRadiusM) / polarMomentM4;
  const angleOfTwistRad = (input.torqueNm * input.lengthM) / (shearModulusPa * polarMomentM4);
  const innerRadiusRatio = innerDiameterM / input.outerDiameterM;
  const shearStressSamples = Array.from({ length: 9 }, (_, index) => {
    const radiusRatio = innerRadiusRatio + ((1 - innerRadiusRatio) * index) / 8;
    return {
      radiusRatio,
      stressMpa: (maxShearStressPa * radiusRatio) / 1e6,
    };
  });

  return {
    sectionType: input.sectionType,
    torqueNm: input.torqueNm,
    lengthM: input.lengthM,
    shearModulusGpa: input.shearModulusGpa,
    outerDiameterM: input.outerDiameterM,
    innerDiameterM,
    polarMomentM4,
    outerRadiusM,
    maxShearStressPa,
    maxShearStressMpa: maxShearStressPa / 1e6,
    angleOfTwistRad,
    angleOfTwistDeg: (angleOfTwistRad * 180) / Math.PI,
    torsionalStiffnessNmPerRad: (shearModulusPa * polarMomentM4) / input.lengthM,
    shearStressSamples,
  };
}

export const torsionCalculatorTools: ToolManifest = {
  toolKey: "torsion",
  tags: ["structures", "torsion", "shaft", "shear-stress", "angle-of-twist"],
  operations: [
    {
      operation: "calculateCircularShaftTorsion",
      description:
        "Calculate polar moment, maximum shear stress, and angle of twist for solid or hollow circular shafts.",
      inputSchema: z.discriminatedUnion("sectionType", [
        z.object({
          sectionType: z.literal("solid-circular"),
          torqueNm: z.number().positive(),
          lengthM: z.number().positive(),
          shearModulusGpa: z.number().positive(),
          outerDiameterM: z.number().positive(),
        }),
        z.object({
          sectionType: z.literal("hollow-circular"),
          torqueNm: z.number().positive(),
          lengthM: z.number().positive(),
          shearModulusGpa: z.number().positive(),
          outerDiameterM: z.number().positive(),
          innerDiameterM: z.number().positive(),
        }),
      ]),
      execute: (input) => calculateCircularShaftTorsion(input),
    },
  ],
};
