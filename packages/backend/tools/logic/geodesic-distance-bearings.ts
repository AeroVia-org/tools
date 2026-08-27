import { z } from "zod";
import { calculateGreatCircleMeasurement, type GeoCoordinate } from "../../utils/geodesic";
import type { ToolManifest } from "../types";

export interface GeodesicDistanceBearingResult {
  startLatitudeDeg: number;
  startLongitudeDeg: number;
  endLatitudeDeg: number;
  endLongitudeDeg: number;
  earthRadiusKm: number;
  centralAngleDeg: number;
  distanceKm: number;
  initialBearingDeg: number;
  finalBearingDeg: number;
}

export function calculateGeodesicDistanceBearings(input: {
  startLatitudeDeg: number;
  startLongitudeDeg: number;
  endLatitudeDeg: number;
  endLongitudeDeg: number;
  earthRadiusKm: number;
}): GeodesicDistanceBearingResult {
  const start: GeoCoordinate = {
    latitude: input.startLatitudeDeg,
    longitude: input.startLongitudeDeg,
  };
  const end: GeoCoordinate = {
    latitude: input.endLatitudeDeg,
    longitude: input.endLongitudeDeg,
  };
  const measurement = calculateGreatCircleMeasurement(start, end, input.earthRadiusKm);

  return {
    startLatitudeDeg: input.startLatitudeDeg,
    startLongitudeDeg: input.startLongitudeDeg,
    endLatitudeDeg: input.endLatitudeDeg,
    endLongitudeDeg: input.endLongitudeDeg,
    earthRadiusKm: input.earthRadiusKm,
    ...measurement,
  };
}

export const geodesicDistanceBearingsTools: ToolManifest = {
  toolKey: "geodesic-distance-bearings",
  tags: ["navigation", "great-circle", "distance", "bearing", "geodesic"],
  operations: [
    {
      operation: "calculateGeodesicDistanceBearings",
      description: "Calculate spherical great-circle distance plus initial and final bearings between two coordinates.",
      inputSchema: z.object({
        startLatitudeDeg: z.number().min(-90).max(90),
        startLongitudeDeg: z.number().min(-180).max(180),
        endLatitudeDeg: z.number().min(-90).max(90),
        endLongitudeDeg: z.number().min(-180).max(180),
        earthRadiusKm: z.number().positive(),
      }),
      execute: (input) => calculateGeodesicDistanceBearings(input),
    },
  ],
};
