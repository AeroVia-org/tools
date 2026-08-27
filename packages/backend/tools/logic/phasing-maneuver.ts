import { z } from "zod";
import type { ToolManifest } from "../types";

const MIN_ONE_REVOLUTION_PHASE_CHANGE_DEG = 360 * (1 / (2 * Math.SQRT2) - 1);

export interface PhasingManeuverCalculatorResult {
  circularOrbitRadiusKm: number;
  desiredPhaseChangeDeg: number;
  gravitationalParameterKm3S2: number;
  circularPeriodS: number;
  phasingPeriodS: number;
  phasingSemiMajorAxisKm: number;
  singleBurnDeltaVms: number;
  totalDeltaVms: number;
}

export function calculatePhasingManeuverCalculator(input: {
  circularOrbitRadiusKm: number;
  desiredPhaseChangeDeg: number;
  gravitationalParameterKm3S2: number;
}): PhasingManeuverCalculatorResult {
  if (!Number.isFinite(input.circularOrbitRadiusKm)) {
    throw new Error("Circular orbit radius must be finite.");
  }

  if (input.circularOrbitRadiusKm <= 0) {
    throw new Error("Circular orbit radius must be greater than 0.");
  }

  if (!Number.isFinite(input.desiredPhaseChangeDeg)) {
    throw new Error("Desired phase change must be finite.");
  }

  if (input.desiredPhaseChangeDeg <= -360) {
    throw new Error("Desired phase change must be greater than -360.");
  }

  if (input.desiredPhaseChangeDeg <= MIN_ONE_REVOLUTION_PHASE_CHANGE_DEG) {
    throw new Error("Desired phase change is too negative for a one-revolution elliptical phasing orbit.");
  }

  if (input.desiredPhaseChangeDeg >= 360) {
    throw new Error("Desired phase change must be less than 360.");
  }

  if (!Number.isFinite(input.gravitationalParameterKm3S2)) {
    throw new Error("Gravitational parameter must be finite.");
  }

  if (input.gravitationalParameterKm3S2 <= 0) {
    throw new Error("Gravitational parameter must be greater than 0.");
  }

  if (Math.abs(input.desiredPhaseChangeDeg) < 1e-9) {
    throw new Error("Desired phase change must be nonzero.");
  }

  const circularPeriodS = 2 * Math.PI * Math.sqrt(input.circularOrbitRadiusKm ** 3 / input.gravitationalParameterKm3S2);
  const phasingPeriodS = circularPeriodS * (1 + input.desiredPhaseChangeDeg / 360);
  if (phasingPeriodS <= 0) {
    throw new Error("Phasing period must remain positive.");
  }
  const phasingSemiMajorAxisKm = (input.gravitationalParameterKm3S2 * (phasingPeriodS / (2 * Math.PI)) ** 2) ** (1 / 3);
  const circularVelocityKms = Math.sqrt(input.gravitationalParameterKm3S2 / input.circularOrbitRadiusKm);
  const phasingVelocityKms = Math.sqrt(
    input.gravitationalParameterKm3S2 * (2 / input.circularOrbitRadiusKm - 1 / phasingSemiMajorAxisKm),
  );
  const singleBurnDeltaVms = Math.abs(phasingVelocityKms - circularVelocityKms) * 1000;

  return {
    circularOrbitRadiusKm: input.circularOrbitRadiusKm,
    desiredPhaseChangeDeg: input.desiredPhaseChangeDeg,
    gravitationalParameterKm3S2: input.gravitationalParameterKm3S2,
    circularPeriodS,
    phasingPeriodS,
    phasingSemiMajorAxisKm,
    singleBurnDeltaVms,
    totalDeltaVms: 2 * singleBurnDeltaVms,
  };
}

export const phasingManeuverCalculatorTools: ToolManifest = {
  toolKey: "phasing-maneuver",
  tags: ["orbit", "phasing", "rendezvous", "delta-v"],
  operations: [
    {
      operation: "calculatePhasingManeuverCalculator",
      description: "Estimate a one-revolution phasing orbit and two-burn delta-v for circular-orbit rendezvous timing.",
      inputSchema: z.object({
        circularOrbitRadiusKm: z.number().gt(0),
        desiredPhaseChangeDeg: z.number().gt(MIN_ONE_REVOLUTION_PHASE_CHANGE_DEG).lt(360),
        gravitationalParameterKm3S2: z.number().gt(0),
      }),
      execute: (input) => calculatePhasingManeuverCalculator(input),
    },
  ],
};
