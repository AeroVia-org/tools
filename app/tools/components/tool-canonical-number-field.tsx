"use client";

import type { ComponentProps } from "react";
import { useUnitInput } from "@packages/backend/lib/use-unit-input";
import { convertQuantity } from "@packages/backend/utils/units";
import { ToolNumberField } from "./tool-page";
import { useToolUnits } from "./use-tool-units";

type Props = Omit<ComponentProps<typeof ToolNumberField>, "unit" | "value" | "onChange"> & {
  canonicalUnit: string;
  preferredUnit?: string;
  value: string;
  onValueChange: (value: string) => void;
};

/** An editable display quantity backed by the tool's unchanged canonical input. */
export function ToolCanonicalNumberField({
  canonicalUnit,
  preferredUnit,
  value,
  onValueChange,
  min,
  max,
  step,
  ...props
}: Props) {
  const units = useToolUnits();
  const displayUnit = units.unit(canonicalUnit, preferredUnit);
  const input = useUnitInput(value, onValueChange, canonicalUnit, displayUnit);
  const convertBound = (bound: string | number | undefined) =>
    bound === undefined ? undefined : convertQuantity(Number(bound), canonicalUnit, displayUnit);
  const displayStep =
    step === undefined || step === "any"
      ? step
      : convertQuantity(Number(step), canonicalUnit, displayUnit) - convertQuantity(0, canonicalUnit, displayUnit);

  return (
    <ToolNumberField
      {...props}
      unit={displayUnit}
      value={input.value}
      onChange={(event) => input.onChange(event.target.value)}
      min={convertBound(min)}
      max={convertBound(max)}
      step={displayStep}
    />
  );
}

/** Preserve an entered physical quantity when its explicit unit selector changes. */
export function convertToolInput(text: string, fromUnit: string, toUnit: string) {
  const number = Number(text);
  return text.trim() && Number.isFinite(number)
    ? String(Number(convertQuantity(number, fromUnit, toUnit).toPrecision(12)))
    : text;
}
