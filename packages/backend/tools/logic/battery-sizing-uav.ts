import { z } from "zod";
import type { ToolManifest } from "../types";

export interface UavBatterySizingResult {
  averagePowerW: number;
  targetFlightTimeMinutes: number;
  nominalVoltageV: number;
  reservePercent: number;
  continuousCRating: number;
  usableEnergyWh: number;
  requiredPackEnergyWh: number;
  requiredCapacityAh: number;
  requiredCapacityMah: number;
  averageCurrentA: number;
  maximumContinuousCurrentA: number;
  cRatingMargin: number;
  cRatingAdequate: boolean;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) throw new Error(`${label} must be finite.`);
};

export function sizeUavBattery(input: {
  averagePowerW: number;
  targetFlightTimeMinutes: number;
  nominalVoltageV: number;
  reservePercent: number;
  continuousCRating: number;
}): UavBatterySizingResult {
  ensureFinite(input.averagePowerW, "Average power");
  ensureFinite(input.targetFlightTimeMinutes, "Target flight time");
  ensureFinite(input.nominalVoltageV, "Nominal voltage");
  ensureFinite(input.reservePercent, "Reserve percent");
  ensureFinite(input.continuousCRating, "Continuous C-rating");

  if (input.averagePowerW <= 0) throw new Error("Average power must be positive.");
  if (input.targetFlightTimeMinutes <= 0) throw new Error("Target flight time must be positive.");
  if (input.nominalVoltageV <= 0) throw new Error("Nominal voltage must be positive.");
  if (input.reservePercent < 0 || input.reservePercent >= 90) {
    throw new Error("Reserve percent must be at least 0 and less than 90.");
  }
  if (input.continuousCRating <= 0) throw new Error("Continuous C-rating must be positive.");

  const usableEnergyWh = (input.averagePowerW * input.targetFlightTimeMinutes) / 60;
  const requiredPackEnergyWh = usableEnergyWh / (1 - input.reservePercent / 100);
  const requiredCapacityAh = requiredPackEnergyWh / input.nominalVoltageV;
  const averageCurrentA = input.averagePowerW / input.nominalVoltageV;
  const maximumContinuousCurrentA = requiredCapacityAh * input.continuousCRating;
  const cRatingMargin = maximumContinuousCurrentA / averageCurrentA - 1;

  return {
    averagePowerW: input.averagePowerW,
    targetFlightTimeMinutes: input.targetFlightTimeMinutes,
    nominalVoltageV: input.nominalVoltageV,
    reservePercent: input.reservePercent,
    continuousCRating: input.continuousCRating,
    usableEnergyWh,
    requiredPackEnergyWh,
    requiredCapacityAh,
    requiredCapacityMah: requiredCapacityAh * 1000,
    averageCurrentA,
    maximumContinuousCurrentA,
    cRatingMargin,
    cRatingAdequate: cRatingMargin >= 0,
  };
}

export const batterySizingUavTools: ToolManifest = {
  toolKey: "battery-sizing-uav",
  tags: ["uav", "battery", "capacity", "c-rating", "energy", "mission-planning"],
  operations: [
    {
      operation: "sizeUavBattery",
      description: "Size UAV battery capacity and check continuous C-rating from target endurance and average power.",
      inputSchema: z.object({
        averagePowerW: z.number().positive(),
        targetFlightTimeMinutes: z.number().positive(),
        nominalVoltageV: z.number().positive(),
        reservePercent: z.number().min(0).lt(90),
        continuousCRating: z.number().positive(),
      }),
      execute: (input) => sizeUavBattery(input),
    },
  ],
};
