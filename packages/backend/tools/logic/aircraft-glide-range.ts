import { z } from "zod";
import type { ToolManifest } from "../types";

export interface AircraftGlideRangeResult {
  altitudeM: number;
  liftToDragRatio: number;
  glideSpeedMps: number;
  windComponentMps: number;
  glideRangeM: number;
  glideRangeKm: number;
  glideTimeS: number;
  sinkRateMps: number;
  groundSpeedMps: number;
}

export function calculateAircraftGlideRange(input: {
  altitudeM: number;
  liftToDragRatio: number;
  glideSpeedMps: number;
  windComponentMps: number;
}): AircraftGlideRangeResult {
  if (!Number.isFinite(input.altitudeM)) {
    throw new Error("Altitude available must be finite.");
  }

  if (input.altitudeM <= 0) {
    throw new Error("Altitude available must be greater than 0.");
  }

  if (!Number.isFinite(input.liftToDragRatio)) {
    throw new Error("Lift-to-drag ratio must be finite.");
  }

  if (input.liftToDragRatio <= 0) {
    throw new Error("Lift-to-drag ratio must be greater than 0.");
  }

  if (!Number.isFinite(input.glideSpeedMps)) {
    throw new Error("Glide speed must be finite.");
  }

  if (input.glideSpeedMps <= 0) {
    throw new Error("Glide speed must be greater than 0.");
  }

  if (!Number.isFinite(input.windComponentMps)) {
    throw new Error("Tailwind component must be finite.");
  }

  const stillAirRangeM = input.altitudeM * input.liftToDragRatio;
  const sinkRateMps = input.glideSpeedMps / input.liftToDragRatio;
  const glideTimeS = input.altitudeM / sinkRateMps;
  const groundSpeedMps = input.glideSpeedMps + input.windComponentMps;
  const glideRangeM = Math.max(0, groundSpeedMps * glideTimeS);

  return {
    altitudeM: input.altitudeM,
    liftToDragRatio: input.liftToDragRatio,
    glideSpeedMps: input.glideSpeedMps,
    windComponentMps: input.windComponentMps,
    glideRangeM,
    glideRangeKm: glideRangeM / 1000,
    glideTimeS,
    sinkRateMps,
    groundSpeedMps,
  };
}

export const aircraftGlideRangeTools: ToolManifest = {
  toolKey: "aircraft-glide-range",
  tags: ["aircraft", "glide", "range", "performance"],
  operations: [
    {
      operation: "calculateAircraftGlideRange",
      description:
        "Estimate still-air glide range, glide time, and sink rate from altitude, speed, and lift-to-drag ratio.",
      inputSchema: z.object({
        altitudeM: z.number().gt(0),
        liftToDragRatio: z.number().gt(0),
        glideSpeedMps: z.number().gt(0),
        windComponentMps: z.number(),
      }),
      execute: (input) => calculateAircraftGlideRange(input),
    },
  ],
};
