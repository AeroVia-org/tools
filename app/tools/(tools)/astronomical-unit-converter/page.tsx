"use client";

import { ArrowLeftRight, Check, Copy, Ruler } from "lucide-react";
import { useState } from "react";

import {
  astronomicalUnits,
  type AstronomicalUnit,
  convertDistance,
} from "@packages/backend/tools/logic/astronomical-unit-converter";
import { Button } from "@packages/ui/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@packages/ui/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@packages/ui/components/ui/select";
import { ToolError, ToolPage, ToolWide } from "../../components/tool-page";

type ConversionState = { result: number | null; error: string | null };

function calculateConversion(
  inputValue: string,
  fromUnit: AstronomicalUnit,
  toUnit: AstronomicalUnit,
): ConversionState {
  if (inputValue.trim() === "") return { result: null, error: null };

  const numeric = Number.parseFloat(inputValue);
  if (Number.isNaN(numeric)) return { result: null, error: "Enter a valid distance." };

  try {
    return { result: fromUnit === toUnit ? numeric : convertDistance(numeric, fromUnit, toUnit), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to convert the distance.",
    };
  }
}

function formatResult(value: number | null) {
  if (value === null) return "—";
  return Number.isInteger(value)
    ? value.toString()
    : value
        .toPrecision(10)
        .replace(/\.0+$/, "")
        .replace(/(\.\d*?)0+($|e)/, "$1$2");
}

function UnitSelect({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: AstronomicalUnit;
  onChange: (value: AstronomicalUnit) => void;
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value} onValueChange={(nextValue) => onChange(nextValue as AstronomicalUnit)}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {astronomicalUnits.map((unit) => (
            <SelectItem key={unit} value={unit}>
              {unit}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

export default function AstronomicalUnitConverterPage() {
  const [inputValue, setInputValue] = useState("");
  const [fromUnit, setFromUnit] = useState<AstronomicalUnit>(astronomicalUnits[0]);
  const [toUnit, setToUnit] = useState<AstronomicalUnit>(astronomicalUnits[1]);
  const [isCopied, setIsCopied] = useState(false);

  const { result, error } = calculateConversion(inputValue, fromUnit, toUnit);
  const resultText = formatResult(result);

  const handleSwapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const handleCopyResult = async () => {
    if (result === null || error) return;
    try {
      await navigator.clipboard.writeText(resultText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 1500);
    } catch {
      // Clipboard access can be unavailable in restricted browser contexts.
    }
  };

  return (
    <ToolPage toolKey="astronomical-unit-converter">
      <ToolWide aria-label="astronomical-unit-converter workspace">
        <div className="grid items-end gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <UnitSelect id="from-unit" label="From" value={fromUnit} onChange={setFromUnit} />
            <Field>
              <FieldLabel htmlFor="input-value">Value</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="input-value"
                  type="number"
                  value={inputValue}
                  onChange={(event) => setInputValue(event.target.value)}
                  placeholder="Enter value"
                />
                <InputGroupAddon align="inline-end">{fromUnit}</InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Swap units"
            title="Swap units"
            disabled={fromUnit === toUnit}
            onClick={handleSwapUnits}
            className="mx-auto"
          >
            <ArrowLeftRight />
          </Button>

          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <UnitSelect id="to-unit" label="To" value={toUnit} onChange={setToUnit} />
            <Field>
              <FieldLabel id="conversion-result-label">Result</FieldLabel>
              <div
                aria-labelledby="conversion-result-label"
                aria-live="polite"
                className="border-border bg-background flex h-10 min-w-0 items-center gap-3 rounded-md border px-3"
              >
                <Ruler className="text-primary size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium tabular-nums">
                  {resultText} {result === null ? "" : toUnit}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={isCopied ? "Result copied" : "Copy result"}
                  title={isCopied ? "Copied" : "Copy result"}
                  disabled={result === null || Boolean(error)}
                  onClick={handleCopyResult}
                >
                  {isCopied ? <Check /> : <Copy />}
                </Button>
              </div>
            </Field>
          </FieldGroup>
        </div>

        <ToolError message={error} />
      </ToolWide>
    </ToolPage>
  );
}
