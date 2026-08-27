"use client";

import { Fuel, Gauge, Ratio, Rocket } from "lucide-react";
import { useState } from "react";

import {
  calculateDeltaV,
  calculateInitialMass,
  calculateRequiredSpecificImpulse,
  type RocketEquationResult,
} from "@packages/backend/tools/logic/rocket-equation";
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
import { ToggleGroup, ToggleGroupItem } from "@packages/ui/components/ui/toggle-group";

import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolNumberField,
  ToolOutput,
  ToolPage,
  ToolQuantityField,
  ToolVisual,
} from "../../components/tool-page";
import { RocketEquationVisualization } from "./visualization";

type CalculationType = "deltaV" | "initialMass" | "specificImpulse";
type MassUnit = "kg" | "lb";
type VelocityUnit = "m/s" | "km/s" | "km/h" | "ft/s";
const massUnits = [
  { value: "kg", label: "kg" },
  { value: "lb", label: "lb" },
];
const velocityUnits = ["m/s", "km/s", "km/h", "ft/s"].map((value) => ({ value, label: value }));
const format = (value: number, digits = 2) =>
  value.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });

function calculateRocketState(values: {
  calculationType: CalculationType;
  initialMass: string;
  finalMass: string;
  specificImpulse: string;
  deltaV: string;
  massUnit: MassUnit;
  velocityUnit: VelocityUnit;
}): { results: RocketEquationResult | null; error: string | null } {
  try {
    let initialMass = Number.parseFloat(values.initialMass);
    let finalMass = Number.parseFloat(values.finalMass);
    const specificImpulse = Number.parseFloat(values.specificImpulse);
    let deltaV = Number.parseFloat(values.deltaV);
    if (values.massUnit === "lb") {
      initialMass *= 0.45359237;
      finalMass *= 0.45359237;
    }
    if (values.velocityUnit === "km/s") deltaV *= 1000;
    if (values.velocityUnit === "km/h") deltaV /= 3.6;
    if (values.velocityUnit === "ft/s") deltaV *= 0.3048;

    if (values.calculationType === "deltaV") {
      if ([initialMass, finalMass, specificImpulse].some(Number.isNaN)) {
        throw new Error("Enter valid initial mass, final mass, and specific impulse values.");
      }
      return { results: calculateDeltaV(initialMass, finalMass, specificImpulse), error: null };
    }
    if (values.calculationType === "initialMass") {
      if ([finalMass, deltaV, specificImpulse].some(Number.isNaN)) {
        throw new Error("Enter valid final mass, delta-v, and specific impulse values.");
      }
      return { results: calculateInitialMass(finalMass, deltaV, specificImpulse), error: null };
    }
    if ([initialMass, finalMass, deltaV].some(Number.isNaN)) {
      throw new Error("Enter valid initial mass, final mass, and delta-v values.");
    }
    return { results: calculateRequiredSpecificImpulse(initialMass, finalMass, deltaV), error: null };
  } catch (error) {
    return { results: null, error: error instanceof Error ? error.message : "Unable to solve the rocket equation." };
  }
}

export default function RocketEquationPage() {
  const [calculationType, setCalculationType] = useState<CalculationType>("deltaV");
  const [initialMass, setInitialMass] = useState("10000");
  const [finalMass, setFinalMass] = useState("5000");
  const [specificImpulse, setSpecificImpulse] = useState("300");
  const [deltaV, setDeltaV] = useState("3000");
  const [massUnit, setMassUnit] = useState<MassUnit>("kg");
  const [velocityUnit, setVelocityUnit] = useState<VelocityUnit>("m/s");
  const { results, error } = calculateRocketState({
    calculationType,
    initialMass,
    finalMass,
    specificImpulse,
    deltaV,
    massUnit,
    velocityUnit,
  });

  return (
    <ToolPage toolKey="rocket-equation">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="rocket-calculation-type">Solve for</FieldLabel>
            <ToggleGroup
              aria-labelledby="rocket-calculation-type"
              className="grid w-full grid-cols-3"
              spacing={0}
              variant="outline"
              value={[calculationType]}
              onValueChange={(values) => values[0] && setCalculationType(values[0] as CalculationType)}
            >
              <ToggleGroupItem value="deltaV">Δv</ToggleGroupItem>
              <ToggleGroupItem value="initialMass">Initial mass</ToggleGroupItem>
              <ToggleGroupItem value="specificImpulse">Isp</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          {calculationType !== "initialMass" && (
            <ToolQuantityField
              id="rocket-initial-mass"
              label="Initial mass"
              value={initialMass}
              onChange={(event) => setInitialMass(event.target.value)}
              unit={massUnit}
              units={massUnits}
              onUnitChange={(value) => setMassUnit(value as MassUnit)}
            />
          )}
          <ToolQuantityField
            id="rocket-final-mass"
            label="Final mass"
            value={finalMass}
            onChange={(event) => setFinalMass(event.target.value)}
            unit={massUnit}
            units={massUnits}
            onUnitChange={(value) => setMassUnit(value as MassUnit)}
          />
          {calculationType !== "deltaV" && (
            <ToolQuantityField
              id="rocket-delta-v"
              label="Delta-v"
              value={deltaV}
              onChange={(event) => setDeltaV(event.target.value)}
              unit={velocityUnit}
              units={velocityUnits}
              onUnitChange={(value) => setVelocityUnit(value as VelocityUnit)}
            />
          )}
          {calculationType !== "specificImpulse" && (
            <ToolNumberField
              id="rocket-specific-impulse"
              label="Specific impulse"
              unit="s"
              value={specificImpulse}
              onChange={(event) => setSpecificImpulse(event.target.value)}
            />
          )}
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Rocket equation result">
        {results ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Ideal burn picture"
              label={`${format(results.deltaV / 1000, 3)} km/s`}
              description="The existing burn view compares wet and dry vehicle mass while propellant exhaust produces the ideal velocity gain."
            >
              <RocketEquationVisualization result={results} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Delta-v"
                value={`${format(results.deltaV / 1000, 4)} km/s`}
                detail={`${format(results.deltaV)} m/s`}
              />
              <ToolMetric
                icon={Ratio}
                label="Mass ratio"
                value={`${format(results.massRatio, 3)}:1`}
                detail={`${format(results.propellantMassFraction * 100)}% propellant`}
              />
              <ToolMetric
                icon={Fuel}
                label="Propellant mass"
                value={`${format(results.propellantMass)} kg`}
                detail={`${format(results.finalMass)} kg final mass`}
              />
              <ToolMetric
                icon={Rocket}
                label="Exhaust velocity"
                value={`${format(results.exhaustVelocity)} m/s`}
                detail={`Isp ${format(results.specificImpulse, 1)} s`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the ideal-burn visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
