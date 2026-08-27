import { z } from "zod";
import type { ToolManifest } from "../types";

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export interface UniformLinearArrayInput {
  elementCount: number;
  spacingWavelengths: number;
  steeringAngleDeg?: number;
  sampleAnglesDeg?: number[];
}

export interface ArrayPatternPoint {
  angleDeg: number;
  normalizedField: number;
  normalizedPower: number;
  gainDb: number;
}

export interface UniformLinearArrayResult {
  elementCount: number;
  spacingWavelengths: number;
  steeringAngleDeg: number;
  progressivePhaseDeg: number;
  approximateDirectivityLinear: number;
  approximateDirectivityDbi: number;
  firstNullBeamwidthDeg: number | null;
  halfPowerBeamwidthDeg: number | null;
  hasVisibleGratingLobe: boolean;
  pattern: ArrayPatternPoint[];
}

function ensurePositive(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
}

function calculateArrayFactor(
  elementCount: number,
  spacingWavelengths: number,
  steeringAngleDeg: number,
  angleDeg: number,
): number {
  const steeringRad = steeringAngleDeg * DEG_TO_RAD;
  const angleRad = angleDeg * DEG_TO_RAD;
  const psi = 2 * Math.PI * spacingWavelengths * (Math.sin(angleRad) - Math.sin(steeringRad));
  const denominator = Math.sin(psi / 2);

  if (Math.abs(denominator) < 1e-10) {
    return 1;
  }

  return Math.abs(Math.sin((elementCount * psi) / 2) / (elementCount * denominator));
}

export function calculateUniformLinearArray(input: UniformLinearArrayInput): UniformLinearArrayResult {
  if (!Number.isInteger(input.elementCount) || input.elementCount < 2 || input.elementCount > 256) {
    throw new Error("Element count must be an integer from 2 to 256.");
  }
  ensurePositive(input.spacingWavelengths, "Element spacing");

  const steeringAngleDeg = input.steeringAngleDeg ?? 0;
  if (!Number.isFinite(steeringAngleDeg) || steeringAngleDeg < -80 || steeringAngleDeg > 80) {
    throw new Error("Steering angle must be between -80 and 80 degrees from broadside.");
  }

  const sampleAnglesDeg = input.sampleAnglesDeg ?? Array.from({ length: 181 }, (_, index) => -90 + index);
  if (
    sampleAnglesDeg.length === 0 ||
    sampleAnglesDeg.length > 721 ||
    sampleAnglesDeg.some((angle) => !Number.isFinite(angle) || angle < -90 || angle > 90)
  ) {
    throw new Error("Sample angles must be finite values between -90 and 90 degrees.");
  }

  const steeringRad = steeringAngleDeg * DEG_TO_RAD;
  const canResolveFirstNull =
    Math.abs(Math.sin(steeringRad)) + 1 / (input.elementCount * input.spacingWavelengths) <= 1;
  const firstNullBeamwidthDeg = canResolveFirstNull
    ? (2 / (input.elementCount * input.spacingWavelengths * Math.cos(steeringRad))) * RAD_TO_DEG
    : null;
  const halfPowerBeamwidthDeg = canResolveFirstNull
    ? (0.886 / (input.elementCount * input.spacingWavelengths * Math.cos(steeringRad))) * RAD_TO_DEG
    : null;
  const hasVisibleGratingLobe = input.spacingWavelengths * (1 + Math.abs(Math.sin(steeringRad))) > 1;
  const approximateDirectivityLinear = input.elementCount;

  return {
    elementCount: input.elementCount,
    spacingWavelengths: input.spacingWavelengths,
    steeringAngleDeg,
    progressivePhaseDeg: -360 * input.spacingWavelengths * Math.sin(steeringRad),
    approximateDirectivityLinear,
    approximateDirectivityDbi: 10 * Math.log10(approximateDirectivityLinear),
    firstNullBeamwidthDeg,
    halfPowerBeamwidthDeg,
    hasVisibleGratingLobe,
    pattern: sampleAnglesDeg.map((angleDeg) => {
      const normalizedField = calculateArrayFactor(
        input.elementCount,
        input.spacingWavelengths,
        steeringAngleDeg,
        angleDeg,
      );
      const normalizedPower = normalizedField ** 2;
      return {
        angleDeg,
        normalizedField,
        normalizedPower,
        gainDb: normalizedPower <= 1e-12 ? -120 : 10 * Math.log10(normalizedPower),
      };
    }),
  };
}

export const antennaArrayCalculatorTools: ToolManifest = {
  toolKey: "antenna-array",
  tags: ["communications", "antenna", "array", "beamforming", "ula"],
  operations: [
    {
      operation: "calculateUniformLinearArray",
      description:
        "Calculate the normalized pattern, steering phase, and beamwidth for a uniform linear antenna array.",
      inputSchema: z.object({
        elementCount: z.number().int().min(2).max(256),
        spacingWavelengths: z.number().positive(),
        steeringAngleDeg: z.number().min(-80).max(80).optional(),
        sampleAnglesDeg: z.array(z.number().min(-90).max(90)).max(721).optional(),
      }),
      execute: (input) => calculateUniformLinearArray(input),
    },
  ],
};
