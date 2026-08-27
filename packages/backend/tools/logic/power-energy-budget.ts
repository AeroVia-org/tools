import { z } from "zod";
import type { ToolManifest } from "../types";

export interface PowerEnergyBudgetInput {
  orbitPeriodMinutes: number;
  sunlightMinutes: number;
  eclipseMinutes: number;
  averageLoadW: number;
  peakLoadW?: number;
  distributionEfficiencyPercent?: number;
  batteryRoundTripEfficiencyPercent?: number;
  batteryDepthOfDischargePercent?: number;
  arrayDegradationPercent?: number;
  powerMarginPercent?: number;
}

export interface PowerEnergyBudgetResult {
  orbitPeriodMinutes: number;
  sunlightMinutes: number;
  eclipseMinutes: number;
  averageLoadW: number;
  peakLoadW: number | null;
  distributionEfficiencyPercent: number;
  batteryRoundTripEfficiencyPercent: number;
  batteryDepthOfDischargePercent: number;
  arrayDegradationPercent: number;
  powerMarginPercent: number;
  loadEnergyPerOrbitWh: number;
  sunlightLoadEnergyWh: number;
  eclipseLoadEnergyWh: number;
  arrayRechargeEnergyWh: number;
  requiredArrayPowerEolW: number;
  requiredArrayPowerBolW: number;
  requiredBatteryCapacityWh: number;
  batteryCapacityAtBusWh: number;
  peakToArrayPowerRatio: number | null;
}

function ensurePositive(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
}

function ensurePercent(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0 || value >= 100) {
    throw new Error(`${label} must be greater than 0 and less than 100 percent.`);
  }
}

export function calculatePowerEnergyBudget(input: PowerEnergyBudgetInput): PowerEnergyBudgetResult {
  const distributionEfficiencyPercent = input.distributionEfficiencyPercent ?? 90;
  const batteryRoundTripEfficiencyPercent = input.batteryRoundTripEfficiencyPercent ?? 90;
  const batteryDepthOfDischargePercent = input.batteryDepthOfDischargePercent ?? 60;
  const arrayDegradationPercent = input.arrayDegradationPercent ?? 15;
  const powerMarginPercent = input.powerMarginPercent ?? 20;

  ensurePositive(input.orbitPeriodMinutes, "Orbit period");
  ensurePositive(input.sunlightMinutes, "Sunlight duration");
  ensurePositive(input.eclipseMinutes, "Eclipse duration");
  ensurePositive(input.averageLoadW, "Average load");
  ensurePercent(distributionEfficiencyPercent, "Distribution efficiency");
  ensurePercent(batteryRoundTripEfficiencyPercent, "Battery round-trip efficiency");
  ensurePercent(batteryDepthOfDischargePercent, "Battery depth of discharge");
  ensurePercent(100 - arrayDegradationPercent, "Remaining array output after degradation");

  if (!Number.isFinite(powerMarginPercent) || powerMarginPercent < 0) {
    throw new Error("Power margin must be a finite non-negative percent.");
  }

  if (input.sunlightMinutes + input.eclipseMinutes > input.orbitPeriodMinutes * 1.01) {
    throw new Error("Sunlight plus eclipse duration cannot exceed the orbit period.");
  }

  if (input.peakLoadW !== undefined && (!Number.isFinite(input.peakLoadW) || input.peakLoadW <= 0)) {
    throw new Error("Peak load must be positive when provided.");
  }

  const sunlightHours = input.sunlightMinutes / 60;
  const eclipseHours = input.eclipseMinutes / 60;
  const distributionEfficiency = distributionEfficiencyPercent / 100;
  const batteryRoundTripEfficiency = batteryRoundTripEfficiencyPercent / 100;
  const batteryDepthOfDischarge = batteryDepthOfDischargePercent / 100;
  const arrayRemainingFraction = 1 - arrayDegradationPercent / 100;
  const marginFactor = 1 + powerMarginPercent / 100;
  const loadEnergyPerOrbitWh = input.averageLoadW * (input.orbitPeriodMinutes / 60);
  const sunlightLoadEnergyWh = input.averageLoadW * sunlightHours;
  const eclipseLoadEnergyWh = input.averageLoadW * eclipseHours;
  const arrayRechargeEnergyWh = eclipseLoadEnergyWh / (distributionEfficiency * batteryRoundTripEfficiency);
  const arraySunlightLoadEnergyWh = sunlightLoadEnergyWh / distributionEfficiency;
  const requiredArrayPowerEolW = ((arraySunlightLoadEnergyWh + arrayRechargeEnergyWh) / sunlightHours) * marginFactor;
  const requiredArrayPowerBolW = requiredArrayPowerEolW / arrayRemainingFraction;
  const batteryCapacityAtBusWh = eclipseLoadEnergyWh / distributionEfficiency;
  const requiredBatteryCapacityWh = batteryCapacityAtBusWh / batteryDepthOfDischarge;

  return {
    orbitPeriodMinutes: input.orbitPeriodMinutes,
    sunlightMinutes: input.sunlightMinutes,
    eclipseMinutes: input.eclipseMinutes,
    averageLoadW: input.averageLoadW,
    peakLoadW: input.peakLoadW ?? null,
    distributionEfficiencyPercent,
    batteryRoundTripEfficiencyPercent,
    batteryDepthOfDischargePercent,
    arrayDegradationPercent,
    powerMarginPercent,
    loadEnergyPerOrbitWh,
    sunlightLoadEnergyWh,
    eclipseLoadEnergyWh,
    arrayRechargeEnergyWh,
    requiredArrayPowerEolW,
    requiredArrayPowerBolW,
    requiredBatteryCapacityWh,
    batteryCapacityAtBusWh,
    peakToArrayPowerRatio: input.peakLoadW === undefined ? null : input.peakLoadW / requiredArrayPowerEolW,
  };
}

export const powerEnergyBudgetTools: ToolManifest = {
  toolKey: "power-energy-budget",
  tags: ["mission-planning", "spacecraft", "power", "battery", "solar-array", "eclipse"],
  operations: [
    {
      operation: "calculatePowerEnergyBudget",
      description:
        "Size spacecraft solar-array and battery capacity from sunlight, eclipse, load, efficiency, degradation, and margin.",
      inputSchema: z.object({
        orbitPeriodMinutes: z.number().positive(),
        sunlightMinutes: z.number().positive(),
        eclipseMinutes: z.number().positive(),
        averageLoadW: z.number().positive(),
        peakLoadW: z.number().positive().optional(),
        distributionEfficiencyPercent: z.number().gt(0).lt(100).optional(),
        batteryRoundTripEfficiencyPercent: z.number().gt(0).lt(100).optional(),
        batteryDepthOfDischargePercent: z.number().gt(0).lt(100).optional(),
        arrayDegradationPercent: z.number().min(0).lt(100).optional(),
        powerMarginPercent: z.number().min(0).optional(),
      }),
      execute: (input) => calculatePowerEnergyBudget(input),
    },
  ],
};
