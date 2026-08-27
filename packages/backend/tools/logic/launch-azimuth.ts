import { z } from "zod";
import type { ToolManifest } from "../types";

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export interface LaunchAzimuthCalculatorResult {
  launchLatitudeDeg: number;
  targetInclinationDeg: number;
  minimumInclinationDeg: number;
  launchAzimuthDeg: number | null;
  retrogradeAzimuthDeg: number | null;
  isReachable: boolean;
}

export function calculateLaunchAzimuthCalculator(input: {
  launchLatitudeDeg: number;
  targetInclinationDeg: number;
}): LaunchAzimuthCalculatorResult {
  if (!Number.isFinite(input.launchLatitudeDeg)) {
    throw new Error("Launch latitude must be finite.");
  }

  if (input.launchLatitudeDeg < -90) {
    throw new Error("Launch latitude must be at least -90.");
  }

  if (input.launchLatitudeDeg > 90) {
    throw new Error("Launch latitude must be no more than 90.");
  }

  if (!Number.isFinite(input.targetInclinationDeg)) {
    throw new Error("Target inclination must be finite.");
  }

  if (input.targetInclinationDeg < 0) {
    throw new Error("Target inclination must be at least 0.");
  }

  if (input.targetInclinationDeg > 180) {
    throw new Error("Target inclination must be no more than 180.");
  }

  if (input.targetInclinationDeg < Math.abs(input.launchLatitudeDeg)) {
    return {
      launchLatitudeDeg: input.launchLatitudeDeg,
      targetInclinationDeg: input.targetInclinationDeg,
      minimumInclinationDeg: Math.abs(input.launchLatitudeDeg),
      launchAzimuthDeg: null,
      retrogradeAzimuthDeg: null,
      isReachable: false,
    };
  }

  const minimumInclinationDeg = Math.abs(input.launchLatitudeDeg);
  const cosAzimuth = Math.cos(input.targetInclinationDeg * DEG_TO_RAD) / Math.cos(input.launchLatitudeDeg * DEG_TO_RAD);
  const launchAzimuthDeg = Math.acos(Math.max(-1, Math.min(1, cosAzimuth))) * RAD_TO_DEG;
  const retrogradeAzimuthDeg = 360 - launchAzimuthDeg;

  return {
    launchLatitudeDeg: input.launchLatitudeDeg,
    targetInclinationDeg: input.targetInclinationDeg,
    minimumInclinationDeg,
    launchAzimuthDeg,
    retrogradeAzimuthDeg,
    isReachable: true,
  };
}

export const launchAzimuthCalculatorTools: ToolManifest = {
  toolKey: "launch-azimuth",
  tags: ["launch", "azimuth", "inclination", "orbit"],
  operations: [
    {
      operation: "calculateLaunchAzimuthCalculator",
      description: "Estimate inertial launch azimuth needed to reach a target inclination from a launch latitude.",
      inputSchema: z.object({
        launchLatitudeDeg: z.number().min(-90).max(90),
        targetInclinationDeg: z.number().min(0).max(180),
      }),
      execute: (input) => calculateLaunchAzimuthCalculator(input),
    },
  ],
};
