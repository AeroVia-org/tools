import { z } from "zod";
import type { ToolManifest } from "../types";

export interface SurveyGridMappingInput {
  areaLengthM: number;
  areaWidthM: number;
  altitudeM: number;
  sensorWidthMm: number;
  sensorHeightMm: number;
  focalLengthMm: number;
  sideOverlapPercent: number;
  frontOverlapPercent: number;
  groundSpeedMps: number;
  turnaroundAllowancePercent?: number;
}

export interface SurveyGridMappingResult {
  areaLengthM: number;
  areaWidthM: number;
  altitudeM: number;
  footprintWidthM: number;
  footprintLengthM: number;
  sideOverlapPercent: number;
  frontOverlapPercent: number;
  lineSpacingM: number;
  photoSpacingM: number;
  flightLineCount: number;
  photosPerLine: number;
  totalPhotoCount: number;
  groundSpeedMps: number;
  photoIntervalSeconds: number;
  straightLineDistanceM: number;
  turnaroundAllowancePercent: number;
  estimatedFlightDistanceM: number;
  estimatedFlightTimeMinutes: number;
  mappedAreaM2: number;
  requestedAreaM2: number;
  coverageRatio: number;
}

function ensurePositive(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
}

function ensureOverlap(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0 || value >= 95) {
    throw new Error(`${label} must be at least 0 and less than 95 percent.`);
  }
}

export function planSurveyGridMapping(input: SurveyGridMappingInput): SurveyGridMappingResult {
  const turnaroundAllowancePercent = input.turnaroundAllowancePercent ?? 15;

  ensurePositive(input.areaLengthM, "Area length");
  ensurePositive(input.areaWidthM, "Area width");
  ensurePositive(input.altitudeM, "Altitude");
  ensurePositive(input.sensorWidthMm, "Sensor width");
  ensurePositive(input.sensorHeightMm, "Sensor height");
  ensurePositive(input.focalLengthMm, "Focal length");
  ensurePositive(input.groundSpeedMps, "Ground speed");
  ensureOverlap(input.sideOverlapPercent, "Side overlap");
  ensureOverlap(input.frontOverlapPercent, "Front overlap");

  if (!Number.isFinite(turnaroundAllowancePercent) || turnaroundAllowancePercent < 0) {
    throw new Error("Turnaround allowance must be a finite non-negative percent.");
  }

  const footprintWidthM = input.altitudeM * (input.sensorWidthMm / input.focalLengthMm);
  const footprintLengthM = input.altitudeM * (input.sensorHeightMm / input.focalLengthMm);
  const lineSpacingM = footprintWidthM * (1 - input.sideOverlapPercent / 100);
  const photoSpacingM = footprintLengthM * (1 - input.frontOverlapPercent / 100);
  const flightLineCount = Math.max(1, Math.ceil(Math.max(0, input.areaWidthM - footprintWidthM) / lineSpacingM) + 1);
  const photosPerLine = Math.max(1, Math.ceil(Math.max(0, input.areaLengthM - footprintLengthM) / photoSpacingM) + 1);
  const totalPhotoCount = flightLineCount * photosPerLine;
  const photoIntervalSeconds = photoSpacingM / input.groundSpeedMps;
  const straightLineDistanceM = flightLineCount * input.areaLengthM;
  const estimatedFlightDistanceM = straightLineDistanceM * (1 + turnaroundAllowancePercent / 100);
  const estimatedFlightTimeMinutes = estimatedFlightDistanceM / input.groundSpeedMps / 60;
  const mappedAreaM2 =
    (footprintWidthM + (flightLineCount - 1) * lineSpacingM) * (footprintLengthM + (photosPerLine - 1) * photoSpacingM);
  const requestedAreaM2 = input.areaLengthM * input.areaWidthM;

  return {
    areaLengthM: input.areaLengthM,
    areaWidthM: input.areaWidthM,
    altitudeM: input.altitudeM,
    footprintWidthM,
    footprintLengthM,
    sideOverlapPercent: input.sideOverlapPercent,
    frontOverlapPercent: input.frontOverlapPercent,
    lineSpacingM,
    photoSpacingM,
    flightLineCount,
    photosPerLine,
    totalPhotoCount,
    groundSpeedMps: input.groundSpeedMps,
    photoIntervalSeconds,
    straightLineDistanceM,
    turnaroundAllowancePercent,
    estimatedFlightDistanceM,
    estimatedFlightTimeMinutes,
    mappedAreaM2,
    requestedAreaM2,
    coverageRatio: mappedAreaM2 / requestedAreaM2,
  };
}

export const surveyGridMappingPlannerTools: ToolManifest = {
  toolKey: "survey-grid-mapping-planner",
  tags: ["uav", "mapping", "photogrammetry", "overlap", "survey-grid", "remote-sensing"],
  operations: [
    {
      operation: "planSurveyGridMapping",
      description:
        "Plan UAV mapping flight-line spacing, photo interval, image count, and flight time from camera footprint and overlap targets.",
      inputSchema: z.object({
        areaLengthM: z.number().positive(),
        areaWidthM: z.number().positive(),
        altitudeM: z.number().positive(),
        sensorWidthMm: z.number().positive(),
        sensorHeightMm: z.number().positive(),
        focalLengthMm: z.number().positive(),
        sideOverlapPercent: z.number().min(0).lt(95),
        frontOverlapPercent: z.number().min(0).lt(95),
        groundSpeedMps: z.number().positive(),
        turnaroundAllowancePercent: z.number().min(0).optional(),
      }),
      execute: (input) => planSurveyGridMapping(input),
    },
  ],
};
