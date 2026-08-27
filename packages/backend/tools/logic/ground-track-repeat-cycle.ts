import { z } from "zod";
import type { ToolManifest } from "../types";

export interface GroundTrackRepeatCycleResult {
  orbitalPeriodMinutes: number;
  repeatDays: number;
  siderealDaySeconds: number;
  orbitsPerDay: number;
  repeatOrbitCount: number;
  longitudeShiftPerOrbitDeg: number;
  repeatErrorOrbits: number;
  repeatErrorLongitudeDeg: number;
}

export function calculateGroundTrackRepeatCycle(input: {
  orbitalPeriodMinutes: number;
  repeatDays: number;
  siderealDaySeconds: number;
}): GroundTrackRepeatCycleResult {
  if (!Number.isFinite(input.orbitalPeriodMinutes)) {
    throw new Error("Orbital period must be finite.");
  }

  if (input.orbitalPeriodMinutes <= 0) {
    throw new Error("Orbital period must be greater than 0.");
  }

  if (!Number.isFinite(input.repeatDays)) {
    throw new Error("Repeat interval must be finite.");
  }

  if (input.repeatDays <= 0) {
    throw new Error("Repeat interval must be greater than 0.");
  }

  if (!Number.isFinite(input.siderealDaySeconds)) {
    throw new Error("Sidereal day must be finite.");
  }

  if (input.siderealDaySeconds <= 0) {
    throw new Error("Sidereal day must be greater than 0.");
  }

  const periodSeconds = input.orbitalPeriodMinutes * 60;
  const orbitsPerDay = input.siderealDaySeconds / periodSeconds;
  const repeatOrbitCount = Math.round(orbitsPerDay * input.repeatDays);
  const longitudeShiftPerOrbitDeg = (360 * periodSeconds) / input.siderealDaySeconds;
  const repeatErrorOrbits = repeatOrbitCount - orbitsPerDay * input.repeatDays;
  const repeatErrorLongitudeDeg = repeatErrorOrbits * longitudeShiftPerOrbitDeg;

  return {
    orbitalPeriodMinutes: input.orbitalPeriodMinutes,
    repeatDays: input.repeatDays,
    siderealDaySeconds: input.siderealDaySeconds,
    orbitsPerDay,
    repeatOrbitCount,
    longitudeShiftPerOrbitDeg,
    repeatErrorOrbits,
    repeatErrorLongitudeDeg,
  };
}

export const groundTrackRepeatCycleTools: ToolManifest = {
  toolKey: "ground-track-repeat-cycle",
  tags: ["orbit", "ground-track", "repeat-cycle"],
  operations: [
    {
      operation: "calculateGroundTrackRepeatCycle",
      description: "Estimate orbit count and longitude shift for a repeating ground-track cycle.",
      inputSchema: z.object({
        orbitalPeriodMinutes: z.number().gt(0),
        repeatDays: z.number().gt(0),
        siderealDaySeconds: z.number().gt(0),
      }),
      execute: (input) => calculateGroundTrackRepeatCycle(input),
    },
  ],
};
