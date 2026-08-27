import { z } from "zod";
import type { ToolManifest } from "../types";

const G = 6.6743e-11; // m^3 kg^-1 s^-2
const M_EARTH = 5.972e24;
const EARTH_MU_M3S2 = G * M_EARTH;

export const ORBITAL_BODY_PRESETS = [
  {
    id: "mercury",
    name: "Mercury",
    radiusKm: 2439.7,
    gravitationalParameterM3S2: 2.2032e13,
  },
  {
    id: "venus",
    name: "Venus",
    radiusKm: 6051.8,
    gravitationalParameterM3S2: 3.24859e14,
  },
  {
    id: "earth",
    name: "Earth",
    radiusKm: 6371,
    gravitationalParameterM3S2: EARTH_MU_M3S2,
    note: "Mean Earth radius. Keeps the legacy AeroVia Earth convention.",
  },
  {
    id: "moon",
    name: "Moon",
    radiusKm: 1737.4,
    gravitationalParameterM3S2: 4.9048695e12,
  },
  {
    id: "mars",
    name: "Mars",
    radiusKm: 3389.5,
    gravitationalParameterM3S2: 4.282837e13,
  },
  {
    id: "jupiter",
    name: "Jupiter",
    radiusKm: 69911,
    gravitationalParameterM3S2: 1.26686534e17,
  },
  {
    id: "saturn",
    name: "Saturn",
    radiusKm: 58232,
    gravitationalParameterM3S2: 3.7931187e16,
  },
  {
    id: "uranus",
    name: "Uranus",
    radiusKm: 25362,
    gravitationalParameterM3S2: 5.793939e15,
  },
  {
    id: "neptune",
    name: "Neptune",
    radiusKm: 24622,
    gravitationalParameterM3S2: 6.836529e15,
  },
] as const;

export type OrbitalBodyPresetId = (typeof ORBITAL_BODY_PRESETS)[number]["id"];

export interface OrbitalBody {
  id: string;
  name: string;
  radiusKm: number;
  gravitationalParameterM3S2: number;
  note?: string;
}

export interface OrbitalOptions {
  bodyId?: OrbitalBodyPresetId;
  customBody?: {
    radiusKm: number;
    gravitationalParameterM3S2: number;
  };
}

export interface OrbitalResult {
  altitudeKm: number; // km
  body: OrbitalBody;
  orbitalRadiusKm: number; // km
  orbitalRadiusM: number; // m
  velocityMs: number; // m/s
  periodS: number; // seconds
  escapeVelocityMs: number; // m/s
  meanMotionRevPerDay: number;
}

/**
 * Calculates circular-orbit velocity and period around a selected central body.
 * @param altitudeKm Altitude above the body's reference radius in kilometers.
 * @returns Orbital properties object.
 * @throws Error if altitude results in an invalid orbital radius.
 */
export function calculateOrbitalProperties(altitudeKm: number, options: OrbitalOptions = {}): OrbitalResult {
  const body = resolveOrbitalBody(options);

  if (altitudeKm < 0) {
    if (altitudeKm < -body.radiusKm) {
      throw new Error(`Altitude cannot be below the center of ${body.name}.`);
    }
    if (altitudeKm < -1e-6) {
      altitudeKm = 0;
    }
  }

  const orbitalRadiusKm = body.radiusKm + altitudeKm;
  const orbitalRadiusM = orbitalRadiusKm * 1000;

  if (orbitalRadiusM <= 0) {
    throw new Error("Orbital radius must be positive.");
  }

  const mu = body.gravitationalParameterM3S2;
  const velocityMs = Math.sqrt(mu / orbitalRadiusM);
  const periodS = 2 * Math.PI * Math.sqrt(Math.pow(orbitalRadiusM, 3) / mu);
  const escapeVelocityMs = Math.sqrt((2 * mu) / orbitalRadiusM);
  const meanMotionRevPerDay = 86400 / periodS;

  return {
    altitudeKm,
    body,
    orbitalRadiusKm,
    orbitalRadiusM,
    velocityMs,
    periodS,
    escapeVelocityMs,
    meanMotionRevPerDay,
  };
}

function resolveOrbitalBody(options: OrbitalOptions): OrbitalBody {
  if (options.customBody) {
    const { radiusKm, gravitationalParameterM3S2 } = options.customBody;

    if (!Number.isFinite(radiusKm) || radiusKm <= 0) {
      throw new Error("Custom body radius must be positive.");
    }

    if (!Number.isFinite(gravitationalParameterM3S2) || gravitationalParameterM3S2 <= 0) {
      throw new Error("Custom body gravitational parameter must be positive.");
    }

    return { id: "custom", name: "Custom body", radiusKm, gravitationalParameterM3S2 };
  }

  const selectedBody = ORBITAL_BODY_PRESETS.find((body) => body.id === (options.bodyId ?? "earth"));

  if (!selectedBody) {
    throw new Error(`Unknown orbital body: ${options.bodyId}`);
  }

  return selectedBody;
}

// ---------------------------------------------------------------------------
// Tool Definition
// ---------------------------------------------------------------------------

export const orbitalCalculatorTools: ToolManifest = {
  toolKey: "circular-orbit",
  tags: ["orbital", "velocity", "period", "circular-orbit"],
  operations: [
    {
      operation: "calculateOrbitalProperties",
      description: "Compute circular-orbit velocity, period, escape speed, and mean motion around a selected body.",
      inputSchema: z.object({
        altitudeKm: z.number().min(0),
        bodyId: z
          .enum(["earth", "moon", "mars", "venus", "mercury", "jupiter", "saturn", "uranus", "neptune"])
          .optional(),
        customBody: z
          .object({
            radiusKm: z.number().positive(),
            gravitationalParameterM3S2: z.number().positive(),
          })
          .optional(),
      }),
      execute: (input) => calculateOrbitalProperties(input.altitudeKm, input),
    },
  ],
};
