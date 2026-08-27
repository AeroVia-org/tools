import { z } from "zod";
import type { ToolManifest } from "../types";

export interface MassBudgetItem {
  name: string;
  category: "payload" | "structure" | "propulsion" | "power" | "avionics" | "thermal" | "communications" | "other";
  dryMassKg: number;
  contingencyPercent?: number;
}

export interface MassBudgetCategorySummary {
  category: MassBudgetItem["category"];
  dryMassKg: number;
  contingencyMassKg: number;
  wetMassKg: number;
  percentOfTotalWetMass: number;
}

export interface PayloadMassBudgetInput {
  items: MassBudgetItem[];
  propellantMassKg?: number;
  systemMarginPercent?: number;
  launchVehicleCapacityKg?: number;
}

export interface PayloadMassBudgetResult {
  itemCount: number;
  dryMassKg: number;
  itemContingencyMassKg: number;
  dryMassWithItemContingencyKg: number;
  propellantMassKg: number;
  systemMarginKg: number;
  totalWetMassKg: number;
  launchVehicleCapacityKg: number | null;
  launchMarginKg: number | null;
  launchMarginPercent: number | null;
  categorySummaries: MassBudgetCategorySummary[];
}

const categorySchema = z.enum([
  "payload",
  "structure",
  "propulsion",
  "power",
  "avionics",
  "thermal",
  "communications",
  "other",
]);

function ensureNonNegative(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a finite non-negative number.`);
  }
}

export function calculatePayloadMassBudget(input: PayloadMassBudgetInput): PayloadMassBudgetResult {
  if (input.items.length === 0) {
    throw new Error("At least one mass budget item is required.");
  }

  const propellantMassKg = input.propellantMassKg ?? 0;
  const systemMarginPercent = input.systemMarginPercent ?? 0;
  ensureNonNegative(propellantMassKg, "Propellant mass");
  ensureNonNegative(systemMarginPercent, "System margin");

  if (input.launchVehicleCapacityKg !== undefined) {
    ensureNonNegative(input.launchVehicleCapacityKg, "Launch vehicle capacity");
    if (input.launchVehicleCapacityKg === 0) {
      throw new Error("Launch vehicle capacity must be positive when provided.");
    }
  }

  const categoryMap = new Map<MassBudgetItem["category"], Omit<MassBudgetCategorySummary, "percentOfTotalWetMass">>();
  let dryMassKg = 0;
  let itemContingencyMassKg = 0;

  for (const item of input.items) {
    if (item.name.trim().length === 0) {
      throw new Error("Mass budget item names must not be empty.");
    }
    ensureNonNegative(item.dryMassKg, `${item.name} dry mass`);
    const contingencyPercent = item.contingencyPercent ?? 0;
    ensureNonNegative(contingencyPercent, `${item.name} contingency`);

    const contingencyMassKg = (item.dryMassKg * contingencyPercent) / 100;
    const wetMassKg = item.dryMassKg + contingencyMassKg;
    dryMassKg += item.dryMassKg;
    itemContingencyMassKg += contingencyMassKg;

    const current = categoryMap.get(item.category) ?? {
      category: item.category,
      dryMassKg: 0,
      contingencyMassKg: 0,
      wetMassKg: 0,
    };
    categoryMap.set(item.category, {
      category: item.category,
      dryMassKg: current.dryMassKg + item.dryMassKg,
      contingencyMassKg: current.contingencyMassKg + contingencyMassKg,
      wetMassKg: current.wetMassKg + wetMassKg,
    });
  }

  const dryMassWithItemContingencyKg = dryMassKg + itemContingencyMassKg;
  const systemMarginKg = (dryMassWithItemContingencyKg * systemMarginPercent) / 100;
  const totalWetMassKg = dryMassWithItemContingencyKg + propellantMassKg + systemMarginKg;
  const launchVehicleCapacityKg = input.launchVehicleCapacityKg ?? null;
  const launchMarginKg = launchVehicleCapacityKg === null ? null : launchVehicleCapacityKg - totalWetMassKg;

  return {
    itemCount: input.items.length,
    dryMassKg,
    itemContingencyMassKg,
    dryMassWithItemContingencyKg,
    propellantMassKg,
    systemMarginKg,
    totalWetMassKg,
    launchVehicleCapacityKg,
    launchMarginKg,
    launchMarginPercent:
      launchVehicleCapacityKg === null || launchMarginKg === null
        ? null
        : (launchMarginKg / launchVehicleCapacityKg) * 100,
    categorySummaries: Array.from(categoryMap.values()).map((summary) => ({
      ...summary,
      percentOfTotalWetMass: totalWetMassKg === 0 ? 0 : (summary.wetMassKg / totalWetMassKg) * 100,
    })),
  };
}

export const payloadMassBudgetTools: ToolManifest = {
  toolKey: "payload-mass-budget",
  tags: ["mission-planning", "mass-budget", "payload", "systems-engineering", "margin"],
  operations: [
    {
      operation: "calculatePayloadMassBudget",
      description:
        "Roll up subsystem dry mass, item contingency, propellant mass, system margin, and launch capacity margin.",
      inputSchema: z.object({
        items: z
          .array(
            z.object({
              name: z.string().min(1),
              category: categorySchema,
              dryMassKg: z.number().min(0),
              contingencyPercent: z.number().min(0).optional(),
            }),
          )
          .min(1),
        propellantMassKg: z.number().min(0).optional(),
        systemMarginPercent: z.number().min(0).optional(),
        launchVehicleCapacityKg: z.number().positive().optional(),
      }),
      execute: (input) => calculatePayloadMassBudget(input),
    },
  ],
};
