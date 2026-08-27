"use client";

import { useState } from "react";

import { ToolNumberField, ToolQuantityField } from "./tool-page";
import { type ToolUnitSystem, useToolUnitPreference } from "./use-tool-unit-preference";

export type NumericInputUnitOption = {
  value: string;
  label: string;
};

export type NumericInput = {
  key: string;
  label: string;
  unit: string;
  defaultValue: string;
  unitOptions?: NumericInputUnitOption[];
  defaultUnit?: string;
  metricUnit?: string;
  imperialUnit?: string;
  convertValue?: (value: number, unit: string) => number;
  convertDefaultValue?: (value: number, unit: string) => number;
};

const inputNumberFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 });

const formatInputValue = (value: number) => {
  if (value !== 0 && Math.abs(value) < 0.000001) {
    return value.toExponential();
  }

  return Number.isInteger(value) ? value.toString() : inputNumberFormatter.format(value).replace(/,/g, "");
};

const unitDefinitions: Record<
  string,
  {
    metricUnit: string;
    imperialUnit: string;
    options: NumericInputUnitOption[];
    toCanonical: Record<string, (value: number) => number>;
    fromCanonical: Record<string, (value: number) => number>;
  }
> = {
  m: {
    metricUnit: "m",
    imperialUnit: "ft",
    options: [
      { value: "m", label: "m" },
      { value: "ft", label: "ft" },
    ],
    toCanonical: { m: (value) => value, ft: (value) => value * 0.3048 },
    fromCanonical: { m: (value) => value, ft: (value) => value / 0.3048 },
  },
  km: {
    metricUnit: "km",
    imperialUnit: "nmi",
    options: [
      { value: "km", label: "km" },
      { value: "nmi", label: "nmi" },
      { value: "mi", label: "mi" },
    ],
    toCanonical: { km: (value) => value, nmi: (value) => value * 1.852, mi: (value) => value * 1.609344 },
    fromCanonical: { km: (value) => value, nmi: (value) => value / 1.852, mi: (value) => value / 1.609344 },
  },
  mm: {
    metricUnit: "mm",
    imperialUnit: "in",
    options: [
      { value: "mm", label: "mm" },
      { value: "in", label: "in" },
    ],
    toCanonical: { mm: (value) => value, in: (value) => value * 25.4 },
    fromCanonical: { mm: (value) => value, in: (value) => value / 25.4 },
  },
  kg: {
    metricUnit: "kg",
    imperialUnit: "lb",
    options: [
      { value: "kg", label: "kg" },
      { value: "lb", label: "lb" },
    ],
    toCanonical: { kg: (value) => value, lb: (value) => value * 0.45359237 },
    fromCanonical: { kg: (value) => value, lb: (value) => value / 0.45359237 },
  },
  "kg/m3": {
    metricUnit: "kg/m3",
    imperialUnit: "slug/ft3",
    options: [
      { value: "kg/m3", label: "kg/m3" },
      { value: "slug/ft3", label: "slug/ft3" },
    ],
    toCanonical: { "kg/m3": (value) => value, "slug/ft3": (value) => value * 515.3788184 },
    fromCanonical: { "kg/m3": (value) => value, "slug/ft3": (value) => value / 515.3788184 },
  },
  "kg/s": {
    metricUnit: "kg/s",
    imperialUnit: "lb/s",
    options: [
      { value: "kg/s", label: "kg/s" },
      { value: "lb/s", label: "lb/s" },
    ],
    toCanonical: { "kg/s": (value) => value, "lb/s": (value) => value * 0.45359237 },
    fromCanonical: { "kg/s": (value) => value, "lb/s": (value) => value / 0.45359237 },
  },
  "m/s": {
    metricUnit: "m/s",
    imperialUnit: "kt",
    options: [
      { value: "m/s", label: "m/s" },
      { value: "kt", label: "kt" },
      { value: "ft/s", label: "ft/s" },
    ],
    toCanonical: { "m/s": (value) => value, kt: (value) => value * 0.514444444, "ft/s": (value) => value * 0.3048 },
    fromCanonical: { "m/s": (value) => value, kt: (value) => value / 0.514444444, "ft/s": (value) => value / 0.3048 },
  },
  kt: {
    metricUnit: "m/s",
    imperialUnit: "kt",
    options: [
      { value: "m/s", label: "m/s" },
      { value: "kt", label: "kt" },
    ],
    toCanonical: { "m/s": (value) => value / 0.514444444, kt: (value) => value },
    fromCanonical: { "m/s": (value) => value * 0.514444444, kt: (value) => value },
  },
  m2: {
    metricUnit: "m2",
    imperialUnit: "ft2",
    options: [
      { value: "m2", label: "m2" },
      { value: "ft2", label: "ft2" },
    ],
    toCanonical: { m2: (value) => value, ft2: (value) => value * 0.09290304 },
    fromCanonical: { m2: (value) => value, ft2: (value) => value / 0.09290304 },
  },
  mm2: {
    metricUnit: "mm2",
    imperialUnit: "in2",
    options: [
      { value: "mm2", label: "mm2" },
      { value: "in2", label: "in2" },
    ],
    toCanonical: { mm2: (value) => value, in2: (value) => value * 645.16 },
    fromCanonical: { mm2: (value) => value, in2: (value) => value / 645.16 },
  },
  m3: {
    metricUnit: "m3",
    imperialUnit: "ft3",
    options: [
      { value: "m3", label: "m3" },
      { value: "ft3", label: "ft3" },
    ],
    toCanonical: { m3: (value) => value, ft3: (value) => value * 0.028316846592 },
    fromCanonical: { m3: (value) => value, ft3: (value) => value / 0.028316846592 },
  },
  m4: {
    metricUnit: "m4",
    imperialUnit: "in4",
    options: [
      { value: "m4", label: "m4" },
      { value: "in4", label: "in4" },
    ],
    toCanonical: { m4: (value) => value, in4: (value) => value * 0.0000004162314256 },
    fromCanonical: { m4: (value) => value, in4: (value) => value / 0.0000004162314256 },
  },
  N: {
    metricUnit: "N",
    imperialUnit: "lbf",
    options: [
      { value: "N", label: "N" },
      { value: "lbf", label: "lbf" },
    ],
    toCanonical: { N: (value) => value, lbf: (value) => value * 4.4482216152605 },
    fromCanonical: { N: (value) => value, lbf: (value) => value / 4.4482216152605 },
  },
  "N m": {
    metricUnit: "N m",
    imperialUnit: "lb ft",
    options: [
      { value: "N m", label: "N m" },
      { value: "lb ft", label: "lb ft" },
    ],
    toCanonical: { "N m": (value) => value, "lb ft": (value) => value * 1.3558179483314004 },
    fromCanonical: { "N m": (value) => value, "lb ft": (value) => value / 1.3558179483314004 },
  },
  W: {
    metricUnit: "W",
    imperialUnit: "hp",
    options: [
      { value: "W", label: "W" },
      { value: "hp", label: "hp" },
    ],
    toCanonical: { W: (value) => value, hp: (value) => value * 745.6998715822702 },
    fromCanonical: { W: (value) => value, hp: (value) => value / 745.6998715822702 },
  },
  Pa: {
    metricUnit: "Pa",
    imperialUnit: "psi",
    options: [
      { value: "Pa", label: "Pa" },
      { value: "psi", label: "psi" },
    ],
    toCanonical: { Pa: (value) => value, psi: (value) => value * 6894.757293168361 },
    fromCanonical: { Pa: (value) => value, psi: (value) => value / 6894.757293168361 },
  },
  MPa: {
    metricUnit: "MPa",
    imperialUnit: "ksi",
    options: [
      { value: "MPa", label: "MPa" },
      { value: "ksi", label: "ksi" },
    ],
    toCanonical: { MPa: (value) => value, ksi: (value) => value * 6.894757293168361 },
    fromCanonical: { MPa: (value) => value, ksi: (value) => value / 6.894757293168361 },
  },
  GPa: {
    metricUnit: "GPa",
    imperialUnit: "Msi",
    options: [
      { value: "GPa", label: "GPa" },
      { value: "Msi", label: "Msi" },
    ],
    toCanonical: { GPa: (value) => value, Msi: (value) => value * 6.894757293168361 },
    fromCanonical: { GPa: (value) => value, Msi: (value) => value / 6.894757293168361 },
  },
  K: {
    metricUnit: "K",
    imperialUnit: "F",
    options: [
      { value: "K", label: "K" },
      { value: "C", label: "C" },
      { value: "F", label: "F" },
    ],
    toCanonical: { K: (value) => value, C: (value) => value + 273.15, F: (value) => (value - 32) * (5 / 9) + 273.15 },
    fromCanonical: { K: (value) => value, C: (value) => value - 273.15, F: (value) => (value - 273.15) * (9 / 5) + 32 },
  },
};

const getUnitOptions = (input: NumericInput) => input.unitOptions ?? unitDefinitions[input.unit]?.options;

const getPreferredUnit = (input: NumericInput, unitSystem: ToolUnitSystem) => {
  if (unitSystem === "imperial") {
    return input.imperialUnit ?? unitDefinitions[input.unit]?.imperialUnit ?? input.defaultUnit ?? input.unit;
  }

  return input.metricUnit ?? unitDefinitions[input.unit]?.metricUnit ?? input.defaultUnit ?? input.unit;
};

const convertFromCanonicalDefault = (input: NumericInput, unit: string) => {
  const defaultValue = Number.parseFloat(input.defaultValue);
  if (Number.isNaN(defaultValue)) {
    return input.defaultValue;
  }

  if (input.convertDefaultValue) {
    return formatInputValue(input.convertDefaultValue(defaultValue, unit));
  }

  if (input.unitOptions) {
    const converter = unitDefinitions[input.unit]?.fromCanonical[unit];
    return converter ? formatInputValue(converter(defaultValue)) : input.defaultValue;
  }

  const converter = unitDefinitions[input.unit]?.fromCanonical[unit];
  return converter ? formatInputValue(converter(defaultValue)) : input.defaultValue;
};

const buildInitialUnits = (inputs: NumericInput[], unitSystem: ToolUnitSystem) => {
  const units: Record<string, string> = {};

  for (const input of inputs) {
    if (getUnitOptions(input)) {
      units[input.key] = getPreferredUnit(input, unitSystem);
    }
  }

  return units;
};

const buildInitialValues = (inputs: NumericInput[], unitSystem: ToolUnitSystem) =>
  Object.fromEntries(
    inputs.map((input) => {
      const unit = getPreferredUnit(input, unitSystem);
      return [input.key, convertFromCanonicalDefault(input, unit)];
    }),
  );

const convertInputValue = (input: NumericInput, value: number, unit: string) => {
  if (input.convertValue) {
    return input.convertValue(value, unit);
  }

  const converter = unitDefinitions[input.unit]?.toCanonical[unit];
  return converter ? converter(value) : value;
};

function calculateNumericResult<Result>({
  inputs,
  values,
  units,
  unitSystem,
  calculate,
}: {
  inputs: NumericInput[];
  values: Record<string, string>;
  units: Record<string, string>;
  unitSystem: ToolUnitSystem;
  calculate: (values: Record<string, number>) => Result;
}) {
  try {
    const parsed = Object.fromEntries(
      inputs.map((input) => {
        const value = Number.parseFloat(values[input.key] ?? "");
        if (Number.isNaN(value)) {
          throw new Error(`Enter a valid number for ${input.label.toLowerCase()}.`);
        }

        const unit = units[input.key] ?? getPreferredUnit(input, unitSystem);
        return [input.key, convertInputValue(input, value, unit)];
      }),
    );

    return { result: calculate(parsed), error: null as string | null };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate this tool.",
    };
  }
}

export type NumericToolField = {
  key: string;
  label: string;
  value: string;
  unit: string;
  units?: NumericInputUnitOption[];
  onValueChange: (value: string) => void;
  onUnitChange: (unit: string) => void;
};

export function useNumericToolForm<Result>({
  inputs,
  calculate,
}: {
  inputs: NumericInput[];
  calculate: (values: Record<string, number>) => Result;
}) {
  const { unitSystem } = useToolUnitPreference();
  const defaultValues = buildInitialValues(inputs, unitSystem);
  const defaultUnits = buildInitialUnits(inputs, unitSystem);
  const [editedForm, setEditedForm] = useState<{
    values: Record<string, string>;
    units: Record<string, string>;
  } | null>(null);
  const values = editedForm?.values ?? defaultValues;
  const units = editedForm?.units ?? defaultUnits;
  const { result, error } = calculateNumericResult({ inputs, values, units, unitSystem, calculate });
  const fields: NumericToolField[] = inputs.map((input) => ({
    key: input.key,
    label: input.label,
    value: values[input.key] ?? "",
    unit: units[input.key] ?? getPreferredUnit(input, unitSystem),
    units: getUnitOptions(input),
    onValueChange: (value) =>
      setEditedForm((current) => ({
        values: { ...(current?.values ?? values), [input.key]: value },
        units: current?.units ?? units,
      })),
    onUnitChange: (unit) =>
      setEditedForm((current) => ({
        values: current?.values ?? values,
        units: { ...(current?.units ?? units), [input.key]: unit },
      })),
  }));

  return { fields, result, error };
}

export function NumericToolFields({
  toolKey,
  fields,
  columns = "two",
}: {
  toolKey: string;
  fields: NumericToolField[];
  columns?: "one" | "two";
}) {
  return (
    <div className={columns === "one" ? "grid gap-4" : "grid gap-4 sm:grid-cols-2"}>
      {fields.map((field) =>
        field.units ? (
          <ToolQuantityField
            key={field.key}
            id={`${toolKey}-${field.key}`}
            label={field.label}
            value={field.value}
            onChange={(event) => field.onValueChange(event.target.value)}
            unit={field.unit}
            units={field.units}
            onUnitChange={field.onUnitChange}
          />
        ) : (
          <ToolNumberField
            key={field.key}
            id={`${toolKey}-${field.key}`}
            label={field.label}
            value={field.value}
            onChange={(event) => field.onValueChange(event.target.value)}
            unit={field.unit}
          />
        ),
      )}
    </div>
  );
}
