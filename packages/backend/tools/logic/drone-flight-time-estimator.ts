import { z } from "zod";
import type { ToolManifest } from "../types";

export interface DroneFlightTimeResult {
  batteryCapacityAh: number;
  nominalVoltageV: number;
  averagePowerW: number;
  reservePercent: number;
  totalEnergyWh: number;
  usableEnergyWh: number;
  estimatedFlightTimeMinutes: number;
  estimatedFlightTimeSeconds: number;
  energyUseWhPerMinute: number;
}

const ensureFinite = (value: number, label: string) => {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be finite.`);
  }
};

export function estimateDroneFlightTime(input: {
  batteryCapacityAh: number;
  nominalVoltageV: number;
  averagePowerW: number;
  reservePercent: number;
}): DroneFlightTimeResult {
  ensureFinite(input.batteryCapacityAh, "Battery capacity");
  ensureFinite(input.nominalVoltageV, "Nominal voltage");
  ensureFinite(input.averagePowerW, "Average power");
  ensureFinite(input.reservePercent, "Reserve percent");

  if (input.batteryCapacityAh <= 0) {
    throw new Error("Battery capacity must be positive.");
  }

  if (input.nominalVoltageV <= 0) {
    throw new Error("Nominal voltage must be positive.");
  }

  if (input.averagePowerW <= 0) {
    throw new Error("Average power must be positive.");
  }

  if (input.reservePercent < 0 || input.reservePercent >= 90) {
    throw new Error("Reserve percent must be at least 0 and less than 90.");
  }

  const totalEnergyWh = input.batteryCapacityAh * input.nominalVoltageV;
  const usableEnergyWh = totalEnergyWh * (1 - input.reservePercent / 100);
  const estimatedFlightTimeMinutes = (usableEnergyWh / input.averagePowerW) * 60;

  return {
    batteryCapacityAh: input.batteryCapacityAh,
    nominalVoltageV: input.nominalVoltageV,
    averagePowerW: input.averagePowerW,
    reservePercent: input.reservePercent,
    totalEnergyWh,
    usableEnergyWh,
    estimatedFlightTimeMinutes,
    estimatedFlightTimeSeconds: estimatedFlightTimeMinutes * 60,
    energyUseWhPerMinute: input.averagePowerW / 60,
  };
}

export const droneFlightTimeEstimatorTools: ToolManifest = {
  toolKey: "drone-flight-time-estimator",
  tags: ["uav", "drone", "battery", "endurance", "flight-time", "energy"],
  operations: [
    {
      operation: "estimateDroneFlightTime",
      description: "Estimate UAV flight time from battery energy, average electrical power, and reserve percentage.",
      inputSchema: z.object({
        batteryCapacityAh: z.number().positive(),
        nominalVoltageV: z.number().positive(),
        averagePowerW: z.number().positive(),
        reservePercent: z.number().min(0).lt(90),
      }),
      execute: (input) => estimateDroneFlightTime(input),
    },
  ],
};
