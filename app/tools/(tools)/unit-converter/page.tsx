"use client";

import { ArrowLeftRight, ArrowRight, Check, Copy } from "lucide-react";
import { useState } from "react";

import { allCategories, convertUnit, type UnitCategory } from "@packages/backend/tools/logic/unit-converter";
import { Button } from "@packages/ui/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@packages/ui/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/ui/select";

import { ToolError, ToolPage, ToolWide } from "../../components/tool-page";

const categories = Object.keys(allCategories) as UnitCategory[];

export default function UnitConverterPage() {
  const [inputValue, setInputValue] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<UnitCategory>(categories[0]);
  const initialUnits = allCategories[selectedCategory];
  const [fromUnit, setFromUnit] = useState(initialUnits[0] ?? "");
  const [toUnit, setToUnit] = useState(initialUnits[1] ?? initialUnits[0] ?? "");
  const [isCopied, setIsCopied] = useState(false);
  const currentUnits = allCategories[selectedCategory];

  const { result, error }: { result: number | null; error: string | null } = (() => {
    if (inputValue.trim() === "") return { result: null, error: null };

    const value = Number.parseFloat(inputValue);
    if (!Number.isFinite(value)) return { result: null, error: "Enter a valid number." };
    if (fromUnit === toUnit) return { result: value, error: null };

    try {
      return { result: convertUnit(value, fromUnit, toUnit, selectedCategory), error: null };
    } catch (caughtError) {
      return {
        result: null,
        error: caughtError instanceof Error ? caughtError.message : "The conversion failed.",
      };
    }
  })();

  const formattedResult =
    result === null ? "" : Number.isInteger(result) ? result.toString() : Number(result.toFixed(6)).toString();

  const changeCategory = (category: UnitCategory) => {
    const units = allCategories[category];
    setSelectedCategory(category);
    setFromUnit(units[0] ?? "");
    setToUnit(units[1] ?? units[0] ?? "");
    setInputValue("");
  };

  const copyResult = () => {
    if (!formattedResult || error) return;
    void navigator.clipboard
      .writeText(formattedResult)
      .then(() => {
        setIsCopied(true);
        window.setTimeout(() => setIsCopied(false), 1500);
      })
      .catch(() => setIsCopied(false));
  };

  const unitItems = currentUnits.map((unit) => ({ value: unit, label: unit }));
  const categoryItems = categories.map((category) => ({ value: category, label: category }));

  return (
    <ToolPage toolKey="unit-converter">
      <ToolWide>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="unit-category">Category</FieldLabel>
            <Select
              items={categoryItems}
              value={selectedCategory}
              onValueChange={(value) => value !== null && changeCategory(value as UnitCategory)}
            >
              <SelectTrigger id="unit-category" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-3">
            <Field>
              <FieldLabel htmlFor="from-unit">From</FieldLabel>
              <Select
                items={unitItems}
                value={fromUnit}
                onValueChange={(value) => value !== null && setFromUnit(value)}
              >
                <SelectTrigger id="from-unit" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {currentUnits.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Button
              type="button"
              variant="outline"
              size="icon"
              title="Swap units"
              aria-label="Swap units"
              disabled={fromUnit === toUnit || !fromUnit || !toUnit}
              onClick={() => {
                setFromUnit(toUnit);
                setToUnit(fromUnit);
              }}
            >
              <ArrowLeftRight />
            </Button>

            <Field>
              <FieldLabel htmlFor="to-unit">To</FieldLabel>
              <Select items={unitItems} value={toUnit} onValueChange={(value) => value !== null && setToUnit(value)}>
                <SelectTrigger id="to-unit" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {currentUnits.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <Field>
              <FieldLabel htmlFor="input-value">Value</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="input-value"
                  type="number"
                  step="any"
                  placeholder="Enter value"
                  value={inputValue}
                  onChange={(event) => setInputValue(event.target.value)}
                />
              </InputGroup>
            </Field>

            <ArrowRight className="text-muted-foreground mx-auto hidden sm:block" aria-hidden="true" />

            <Field>
              <FieldLabel htmlFor="result-value">Result</FieldLabel>
              <InputGroup>
                <output
                  id="result-value"
                  className="min-w-0 flex-1 truncate px-2.5 text-sm tabular-nums"
                  aria-live="polite"
                >
                  {formattedResult || "—"}
                </output>
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-xs"
                    title={isCopied ? "Copied" : "Copy result"}
                    aria-label={isCopied ? "Result copied" : "Copy result"}
                    disabled={!formattedResult || !!error}
                    onClick={copyResult}
                  >
                    {isCopied ? <Check className="text-success" /> : <Copy />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </div>
        </FieldGroup>

        <ToolError message={error} className="mt-4" />
      </ToolWide>
    </ToolPage>
  );
}
