import { z } from "zod";
import type { ToolManifest } from "../types";

export interface AtmosphericAttenuationInput {
  pathLengthKm: number;
  elevationAngleDeg?: number;
  oxygenSpecificAttenuationDbPerKm?: number;
  waterVaporSpecificAttenuationDbPerKm?: number;
  rainSpecificAttenuationDbPerKm?: number;
  cloudFogSpecificAttenuationDbPerKm?: number;
  miscellaneousLossDb?: number;
}

export interface AtmosphericAttenuationResult {
  pathLengthKm: number;
  elevationAngleDeg: number;
  slantFactor: number;
  effectivePathLengthKm: number;
  oxygenLossDb: number;
  waterVaporLossDb: number;
  rainLossDb: number;
  cloudFogLossDb: number;
  gaseousLossDb: number;
  precipitationLossDb: number;
  miscellaneousLossDb: number;
  totalAttenuationDb: number;
  powerTransmissionPercent: number;
}

function ensureNonNegative(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a finite non-negative number.`);
  }
}

export function calculateAtmosphericAttenuation(input: AtmosphericAttenuationInput): AtmosphericAttenuationResult {
  if (!Number.isFinite(input.pathLengthKm) || input.pathLengthKm <= 0) {
    throw new Error("Path length must be a positive finite number.");
  }

  const elevationAngleDeg = input.elevationAngleDeg ?? 90;
  if (!Number.isFinite(elevationAngleDeg) || elevationAngleDeg < 1 || elevationAngleDeg > 90) {
    throw new Error("Elevation angle must be between 1 and 90 degrees.");
  }

  const oxygenSpecificAttenuationDbPerKm = input.oxygenSpecificAttenuationDbPerKm ?? 0;
  const waterVaporSpecificAttenuationDbPerKm = input.waterVaporSpecificAttenuationDbPerKm ?? 0;
  const rainSpecificAttenuationDbPerKm = input.rainSpecificAttenuationDbPerKm ?? 0;
  const cloudFogSpecificAttenuationDbPerKm = input.cloudFogSpecificAttenuationDbPerKm ?? 0;
  const miscellaneousLossDb = input.miscellaneousLossDb ?? 0;

  ensureNonNegative(oxygenSpecificAttenuationDbPerKm, "Oxygen specific attenuation");
  ensureNonNegative(waterVaporSpecificAttenuationDbPerKm, "Water vapor specific attenuation");
  ensureNonNegative(rainSpecificAttenuationDbPerKm, "Rain specific attenuation");
  ensureNonNegative(cloudFogSpecificAttenuationDbPerKm, "Cloud/fog specific attenuation");
  ensureNonNegative(miscellaneousLossDb, "Miscellaneous loss");

  const slantFactor = 1 / Math.sin((elevationAngleDeg * Math.PI) / 180);
  const effectivePathLengthKm = input.pathLengthKm * slantFactor;
  const oxygenLossDb = oxygenSpecificAttenuationDbPerKm * effectivePathLengthKm;
  const waterVaporLossDb = waterVaporSpecificAttenuationDbPerKm * effectivePathLengthKm;
  const rainLossDb = rainSpecificAttenuationDbPerKm * effectivePathLengthKm;
  const cloudFogLossDb = cloudFogSpecificAttenuationDbPerKm * effectivePathLengthKm;
  const gaseousLossDb = oxygenLossDb + waterVaporLossDb;
  const precipitationLossDb = rainLossDb + cloudFogLossDb;
  const totalAttenuationDb = gaseousLossDb + precipitationLossDb + miscellaneousLossDb;

  return {
    pathLengthKm: input.pathLengthKm,
    elevationAngleDeg,
    slantFactor,
    effectivePathLengthKm,
    oxygenLossDb,
    waterVaporLossDb,
    rainLossDb,
    cloudFogLossDb,
    gaseousLossDb,
    precipitationLossDb,
    miscellaneousLossDb,
    totalAttenuationDb,
    powerTransmissionPercent: 100 * 10 ** (-totalAttenuationDb / 10),
  };
}

export const atmosphericAttenuationTools: ToolManifest = {
  toolKey: "atmospheric-attenuation",
  tags: ["communications", "atmosphere", "attenuation", "rain-fade", "link-budget"],
  operations: [
    {
      operation: "calculateAtmosphericAttenuation",
      description: "Combine gaseous, rain, cloud/fog, and miscellaneous atmospheric losses over a slant path.",
      inputSchema: z.object({
        pathLengthKm: z.number().positive(),
        elevationAngleDeg: z.number().min(1).max(90).optional(),
        oxygenSpecificAttenuationDbPerKm: z.number().min(0).optional(),
        waterVaporSpecificAttenuationDbPerKm: z.number().min(0).optional(),
        rainSpecificAttenuationDbPerKm: z.number().min(0).optional(),
        cloudFogSpecificAttenuationDbPerKm: z.number().min(0).optional(),
        miscellaneousLossDb: z.number().min(0).optional(),
      }),
      execute: (input) => calculateAtmosphericAttenuation(input),
    },
  ],
};
