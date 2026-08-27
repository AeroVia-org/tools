import { z } from "zod";
import type { ToolManifest } from "../types";

export interface C3EnergyCalculatorResult {
  characteristicEnergyKm2S2: number;
  parkingOrbitRadiusKm: number;
  gravitationalParameterKm3S2: number;
  hyperbolicExcessSpeedKms: number;
  circularSpeedKms: number;
  escapeSpeedKms: number;
  perigeeSpeedKms: number;
  departureDeltaVms: number;
  parabolicEscapeDeltaVms: number;
  c3EnergyDeltaVms: number;
}

export function calculateC3EnergyCalculator(input: {
  characteristicEnergyKm2S2: number;
  parkingOrbitRadiusKm: number;
  gravitationalParameterKm3S2: number;
}): C3EnergyCalculatorResult {
  if (!Number.isFinite(input.characteristicEnergyKm2S2)) {
    throw new Error("Characteristic energy C3 must be finite.");
  }

  if (input.characteristicEnergyKm2S2 < 0) {
    throw new Error("Characteristic energy C3 must be at least 0.");
  }

  if (!Number.isFinite(input.parkingOrbitRadiusKm)) {
    throw new Error("Parking orbit radius must be finite.");
  }

  if (input.parkingOrbitRadiusKm <= 0) {
    throw new Error("Parking orbit radius must be greater than 0.");
  }

  if (!Number.isFinite(input.gravitationalParameterKm3S2)) {
    throw new Error("Gravitational parameter must be finite.");
  }

  if (input.gravitationalParameterKm3S2 <= 0) {
    throw new Error("Gravitational parameter must be greater than 0.");
  }

  const hyperbolicExcessSpeedKms = Math.sqrt(input.characteristicEnergyKm2S2);
  const circularSpeedKms = Math.sqrt(input.gravitationalParameterKm3S2 / input.parkingOrbitRadiusKm);
  const escapeSpeedKms = Math.sqrt((2 * input.gravitationalParameterKm3S2) / input.parkingOrbitRadiusKm);
  const perigeeSpeedKms = Math.sqrt(
    input.characteristicEnergyKm2S2 + (2 * input.gravitationalParameterKm3S2) / input.parkingOrbitRadiusKm,
  );
  const departureDeltaVms = (perigeeSpeedKms - circularSpeedKms) * 1000;
  const parabolicEscapeDeltaVms = (escapeSpeedKms - circularSpeedKms) * 1000;
  const c3EnergyDeltaVms = (perigeeSpeedKms - escapeSpeedKms) * 1000;

  return {
    characteristicEnergyKm2S2: input.characteristicEnergyKm2S2,
    parkingOrbitRadiusKm: input.parkingOrbitRadiusKm,
    gravitationalParameterKm3S2: input.gravitationalParameterKm3S2,
    hyperbolicExcessSpeedKms,
    circularSpeedKms,
    escapeSpeedKms,
    perigeeSpeedKms,
    departureDeltaVms,
    parabolicEscapeDeltaVms,
    c3EnergyDeltaVms,
  };
}

export const c3EnergyCalculatorTools: ToolManifest = {
  toolKey: "c3-energy",
  tags: ["orbit", "c3", "escape", "departure"],
  operations: [
    {
      operation: "calculateC3EnergyCalculator",
      description: "Convert characteristic energy into hyperbolic excess speed and parking-orbit departure delta-v.",
      inputSchema: z.object({
        characteristicEnergyKm2S2: z.number().min(0),
        parkingOrbitRadiusKm: z.number().gt(0),
        gravitationalParameterKm3S2: z.number().gt(0),
      }),
      execute: (input) => calculateC3EnergyCalculator(input),
    },
  ],
};
