import { z } from "zod";
import type { ToolManifest } from "../types";

export interface VnEnvelopeInput {
  stallSpeedMps: number;
  positiveLimitLoadFactor: number;
  negativeLimitLoadFactor: number;
  designDiveSpeedMps: number;
}

export interface VnEnvelopeResult {
  stallSpeedMps: number;
  positiveLimitLoadFactor: number;
  negativeLimitLoadFactor: number;
  designDiveSpeedMps: number;
  maneuverSpeedMps: number;
  negativeStallSpeedMps: number;
  cornerSpeedMps: number;
  positiveStallBoundary: Array<{ speedMps: number; loadFactor: number }>;
  negativeStallBoundary: Array<{ speedMps: number; loadFactor: number }>;
  envelopePolygon: Array<{ speedMps: number; loadFactor: number }>;
}

export interface StallSpeedForLoadInput {
  stallSpeedMps: number;
  loadFactor: number;
}

export interface StallSpeedForLoadResult {
  stallSpeedMps: number;
  loadFactor: number;
  requiredSpeedMps: number;
}

function assertPositive(value: number, label: string) {
  if (value <= 0) {
    throw new Error(`${label} must be positive.`);
  }
}

export function calculateStallSpeedForLoad(input: StallSpeedForLoadInput): StallSpeedForLoadResult {
  assertPositive(input.stallSpeedMps, "Stall speed");
  if (input.loadFactor === 0) {
    throw new Error("Load factor cannot be zero.");
  }

  return {
    stallSpeedMps: input.stallSpeedMps,
    loadFactor: input.loadFactor,
    requiredSpeedMps: input.stallSpeedMps * Math.sqrt(Math.abs(input.loadFactor)),
  };
}

export function calculateVnEnvelope(input: VnEnvelopeInput): VnEnvelopeResult {
  assertPositive(input.stallSpeedMps, "Stall speed");
  assertPositive(input.positiveLimitLoadFactor, "Positive limit load factor");
  if (input.negativeLimitLoadFactor >= 0) {
    throw new Error("Negative limit load factor must be negative.");
  }
  assertPositive(input.designDiveSpeedMps, "Design dive speed");

  const maneuverSpeedMps = input.stallSpeedMps * Math.sqrt(input.positiveLimitLoadFactor);
  const negativeStallSpeedMps = input.stallSpeedMps * Math.sqrt(Math.abs(input.negativeLimitLoadFactor));
  if (input.designDiveSpeedMps <= maneuverSpeedMps) {
    throw new Error("Design dive speed must be greater than maneuver speed.");
  }

  const positiveStallBoundary = Array.from({ length: 32 }, (_, index) => {
    const speedMps = (index / 31) * maneuverSpeedMps;
    return {
      speedMps,
      loadFactor: (speedMps / input.stallSpeedMps) ** 2,
    };
  });
  const negativeStallBoundary = Array.from({ length: 32 }, (_, index) => {
    const speedMps = (index / 31) * negativeStallSpeedMps;
    return {
      speedMps,
      loadFactor: -((speedMps / input.stallSpeedMps) ** 2),
    };
  });

  return {
    stallSpeedMps: input.stallSpeedMps,
    positiveLimitLoadFactor: input.positiveLimitLoadFactor,
    negativeLimitLoadFactor: input.negativeLimitLoadFactor,
    designDiveSpeedMps: input.designDiveSpeedMps,
    maneuverSpeedMps,
    negativeStallSpeedMps,
    cornerSpeedMps: maneuverSpeedMps,
    positiveStallBoundary,
    negativeStallBoundary,
    envelopePolygon: [
      { speedMps: 0, loadFactor: 0 },
      { speedMps: maneuverSpeedMps, loadFactor: input.positiveLimitLoadFactor },
      { speedMps: input.designDiveSpeedMps, loadFactor: input.positiveLimitLoadFactor },
      { speedMps: input.designDiveSpeedMps, loadFactor: input.negativeLimitLoadFactor },
      { speedMps: negativeStallSpeedMps, loadFactor: input.negativeLimitLoadFactor },
      { speedMps: 0, loadFactor: 0 },
    ],
  };
}

export const performanceEnvelopesTools: ToolManifest = {
  toolKey: "performance-envelopes",
  tags: ["aircraft", "flight-envelope", "v-n-diagram", "load-factor", "stall"],
  operations: [
    {
      operation: "calculateVnEnvelope",
      description:
        "Generate a basic maneuver V-n envelope from stall speed, limit load factors, and design dive speed.",
      inputSchema: z.object({
        stallSpeedMps: z.number().positive(),
        positiveLimitLoadFactor: z.number().positive(),
        negativeLimitLoadFactor: z.number().negative(),
        designDiveSpeedMps: z.number().positive(),
      }),
      execute: (input) => calculateVnEnvelope(input),
    },
    {
      operation: "calculateStallSpeedForLoad",
      description: "Compute the stall speed required to sustain a selected positive or negative load factor.",
      inputSchema: z.object({
        stallSpeedMps: z.number().positive(),
        loadFactor: z.number().refine((value) => value !== 0, "Load factor cannot be zero."),
      }),
      execute: (input) => calculateStallSpeedForLoad(input),
    },
  ],
};
