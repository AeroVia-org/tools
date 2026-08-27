"use client";

import { Fuel, PieChart, Scale, Weight } from "lucide-react";
import { useState } from "react";

import { calculatePropellantMassFraction } from "@packages/backend/tools/logic/propellant-mass-fraction";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/ui/select";
import { Separator } from "@packages/ui/components/ui/separator";

import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolNumberField,
  ToolOutput,
  ToolPage,
  ToolVisual,
} from "../../components/tool-page";
import Visualization from "./visualization";

type MassUnit = "kg" | "lb";
const KG_TO_LB = 2.20462;
const LB_TO_KG = 1 / KG_TO_LB;
const massUnitOptions = [
  { value: "kg", label: "Kilograms (kg)" },
  { value: "lb", label: "Pounds (lb)" },
];
const formatNumber = (value: number, decimals = 3) =>
  value.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

function calculateMassFractionState(initialValue: string, finalValue: string, unit: MassUnit) {
  try {
    const initial = Number.parseFloat(initialValue);
    const final = Number.parseFloat(finalValue);
    if ([initial, final].some(Number.isNaN)) throw new Error("Enter valid numbers for both masses.");
    const scale = unit === "lb" ? LB_TO_KG : 1;
    return { result: calculatePropellantMassFraction(initial * scale, final * scale), error: null };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate propellant mass fraction.",
    };
  }
}

export default function PropellantMassFractionPage() {
  const [initialMassValue, setInitialMassValue] = useState("10000");
  const [finalMassValue, setFinalMassValue] = useState("2000");
  const [massUnit, setMassUnit] = useState<MassUnit>("kg");
  const { result, error } = calculateMassFractionState(initialMassValue, finalMassValue, massUnit);
  const convert = (kg: number) => (massUnit === "lb" ? kg * KG_TO_LB : kg);
  const visualizationResult = result
    ? {
        initialMass: convert(result.initialMass),
        propellantMass: convert(result.propellantMass),
        structuralMass: convert(result.structuralMass),
        propellantMassFraction: result.propellantMassFraction,
        structuralMassFraction: result.structuralMassFraction,
        massUnit,
      }
    : null;

  return (
    <ToolPage toolKey="propellant-mass-fraction">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="propellant-mass-unit">Mass unit</FieldLabel>
            <Select items={massUnitOptions} value={massUnit} onValueChange={(value) => setMassUnit(value as MassUnit)}>
              <SelectTrigger id="propellant-mass-unit" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {massUnitOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <ToolNumberField
            id="propellant-initial-mass"
            label="Initial wet mass"
            unit={massUnit}
            value={initialMassValue}
            onChange={(event) => setInitialMassValue(event.target.value)}
          />
          <ToolNumberField
            id="propellant-final-mass"
            label="Final dry mass"
            unit={massUnit}
            value={finalMassValue}
            onChange={(event) => setFinalMassValue(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Propellant mass fraction result">
        {result && visualizationResult ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Vehicle mass split"
              label={`${formatNumber(result.propellantMassFraction * 100, 1)}% propellant`}
              description="The existing mass-split view compares propellant and dry mass within the initial wet mass."
            >
              <Visualization {...visualizationResult} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={PieChart}
                label="Propellant mass fraction"
                value={formatNumber(result.propellantMassFraction, 3)}
                detail={`${formatNumber(result.propellantMassFraction * 100, 1)}% of wet mass`}
              />
              <ToolMetric
                icon={Scale}
                label="Dry mass fraction"
                value={formatNumber(result.structuralMassFraction, 3)}
                detail={`${formatNumber(result.structuralMassFraction * 100, 1)}% of wet mass`}
              />
              <ToolMetric
                icon={Weight}
                label="Initial mass"
                value={`${formatNumber(convert(result.initialMass), 1)} ${massUnit}`}
                detail="Wet mass before burn"
              />
              <ToolMetric
                icon={Fuel}
                label="Propellant mass"
                value={`${formatNumber(convert(result.propellantMass), 1)} ${massUnit}`}
                detail={`${formatNumber(convert(result.structuralMass), 1)} ${massUnit} dry mass`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the masses to restore the vehicle mass-split visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
