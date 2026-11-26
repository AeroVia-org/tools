"use client";

import { displayQuantity, formatQuantity } from "@packages/backend/utils/units";
import { useToolUnitPreference } from "./use-tool-unit-preference";

/** Presentation helpers; always pass the unit declared by the calculation contract. */
export function useToolUnits() {
  const preference = useToolUnitPreference();
  return {
    ...preference,
    format: (value: number, unit: string, digits = 2, preferredUnit?: string) =>
      formatQuantity(value, unit, preference.unitSystem, digits, preferredUnit),
    value: (value: number, unit: string, preferredUnit?: string) =>
      displayQuantity(value, unit, preference.unitSystem, preferredUnit).value,
    unit: (unit: string, preferredUnit?: string) => displayQuantity(0, unit, preference.unitSystem, preferredUnit).unit,
  };
}
