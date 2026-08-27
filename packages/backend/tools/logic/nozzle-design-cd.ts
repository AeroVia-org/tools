import { z } from "zod";
import type { ToolManifest } from "../types";

const STANDARD_GRAVITY_MPS2 = 9.80665;

export interface IdealNozzleInput {
  chamberPressurePa: number;
  chamberTemperatureK: number;
  throatAreaM2: number;
  exitMach: number;
  ambientPressurePa: number;
  gamma?: number;
  gasConstantJKgK?: number;
  dischargeCoefficient?: number;
}

export interface IdealNozzleResult {
  chamberPressurePa: number;
  chamberTemperatureK: number;
  throatAreaM2: number;
  exitMach: number;
  ambientPressurePa: number;
  gamma: number;
  gasConstantJKgK: number;
  dischargeCoefficient: number;
  exitTemperatureK: number;
  exitPressurePa: number;
  exitAreaRatio: number;
  exitAreaM2: number;
  massFlowKgS: number;
  exitVelocityMps: number;
  momentumThrustN: number;
  pressureThrustN: number;
  totalThrustN: number;
  thrustCoefficient: number;
  characteristicVelocityMps: number;
  specificImpulseS: number;
  expansionState: "underexpanded" | "ideally-expanded" | "overexpanded";
}

function ensurePositive(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
}

export function calculateIdealCdNozzle(input: IdealNozzleInput): IdealNozzleResult {
  const gamma = input.gamma ?? 1.22;
  const gasConstantJKgK = input.gasConstantJKgK ?? 355;
  const dischargeCoefficient = input.dischargeCoefficient ?? 1;

  ensurePositive(input.chamberPressurePa, "Chamber pressure");
  ensurePositive(input.chamberTemperatureK, "Chamber temperature");
  ensurePositive(input.throatAreaM2, "Throat area");
  ensurePositive(input.exitMach, "Exit Mach number");
  ensurePositive(input.ambientPressurePa, "Ambient pressure");
  ensurePositive(gasConstantJKgK, "Gas constant");
  ensurePositive(dischargeCoefficient, "Discharge coefficient");

  if (!Number.isFinite(gamma) || gamma <= 1) {
    throw new Error("Specific heat ratio must be greater than 1.");
  }

  if (input.exitMach <= 1) {
    throw new Error("A converging-diverging nozzle exit Mach number must be greater than 1.");
  }

  if (dischargeCoefficient > 1) {
    throw new Error("Discharge coefficient cannot exceed 1.");
  }

  const temperatureRatio = 1 / (1 + ((gamma - 1) / 2) * input.exitMach ** 2);
  const pressureRatio = temperatureRatio ** (gamma / (gamma - 1));
  const exitTemperatureK = input.chamberTemperatureK * temperatureRatio;
  const exitPressurePa = input.chamberPressurePa * pressureRatio;
  const areaFactor = (2 / (gamma + 1)) * (1 + ((gamma - 1) / 2) * input.exitMach ** 2);
  const exitAreaRatio = (1 / input.exitMach) * areaFactor ** ((gamma + 1) / (2 * (gamma - 1)));
  const exitAreaM2 = input.throatAreaM2 * exitAreaRatio;
  const massFlowKgS =
    dischargeCoefficient *
    input.throatAreaM2 *
    input.chamberPressurePa *
    Math.sqrt(gamma / (gasConstantJKgK * input.chamberTemperatureK)) *
    (2 / (gamma + 1)) ** ((gamma + 1) / (2 * (gamma - 1)));
  const exitVelocityMps = input.exitMach * Math.sqrt(gamma * gasConstantJKgK * exitTemperatureK);
  const momentumThrustN = massFlowKgS * exitVelocityMps;
  const pressureThrustN = (exitPressurePa - input.ambientPressurePa) * exitAreaM2;
  const totalThrustN = momentumThrustN + pressureThrustN;
  const thrustCoefficient = totalThrustN / (input.chamberPressurePa * input.throatAreaM2);
  const characteristicVelocityMps = (input.chamberPressurePa * input.throatAreaM2) / massFlowKgS;
  const specificImpulseS = totalThrustN / (massFlowKgS * STANDARD_GRAVITY_MPS2);
  const pressureMismatch = (exitPressurePa - input.ambientPressurePa) / input.ambientPressurePa;

  return {
    chamberPressurePa: input.chamberPressurePa,
    chamberTemperatureK: input.chamberTemperatureK,
    throatAreaM2: input.throatAreaM2,
    exitMach: input.exitMach,
    ambientPressurePa: input.ambientPressurePa,
    gamma,
    gasConstantJKgK,
    dischargeCoefficient,
    exitTemperatureK,
    exitPressurePa,
    exitAreaRatio,
    exitAreaM2,
    massFlowKgS,
    exitVelocityMps,
    momentumThrustN,
    pressureThrustN,
    totalThrustN,
    thrustCoefficient,
    characteristicVelocityMps,
    specificImpulseS,
    expansionState:
      Math.abs(pressureMismatch) <= 0.01
        ? "ideally-expanded"
        : exitPressurePa > input.ambientPressurePa
          ? "underexpanded"
          : "overexpanded",
  };
}

export const nozzleDesignCdTools: ToolManifest = {
  toolKey: "nozzle-design-cd",
  tags: ["propulsion", "nozzle", "isentropic", "rocket", "thrust"],
  operations: [
    {
      operation: "calculateIdealCdNozzle",
      description: "Calculate ideal converging-diverging nozzle area ratio, mass flow, exit state, thrust, and Isp.",
      inputSchema: z.object({
        chamberPressurePa: z.number().positive(),
        chamberTemperatureK: z.number().positive(),
        throatAreaM2: z.number().positive(),
        exitMach: z.number().gt(1),
        ambientPressurePa: z.number().positive(),
        gamma: z.number().gt(1).optional(),
        gasConstantJKgK: z.number().positive().optional(),
        dischargeCoefficient: z.number().positive().max(1).optional(),
      }),
      execute: (input) => calculateIdealCdNozzle(input),
    },
  ],
};
