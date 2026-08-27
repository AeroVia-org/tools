"use client";

import { Gauge, PlaneTakeoff, Scale, Weight } from "lucide-react";
import { useState } from "react";

import {
  calculateMaximumMass,
  calculateRequiredThrust,
  calculateTWR,
  type TWRResult,
} from "@packages/backend/tools/logic/thrust-to-weight-ratio";
import { Field, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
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
import { TWRVisualization } from "./visualization";

type CalculationType = "twr" | "thrust" | "mass";
type ThrustUnit = "N" | "lbf" | "kgf";
type MassUnit = "kg" | "lb";
const thrustUnits = [
  { value: "N", label: "N" },
  { value: "lbf", label: "lbf" },
  { value: "kgf", label: "kgf" },
];
const massUnits = ["kg", "lb"].map((value) => ({ value, label: value }));
const thrustToN = (value: number, unit: ThrustUnit) =>
  unit === "lbf" ? value * 4.44822 : unit === "kgf" ? value * 9.80665 : value;
const massToKg = (value: number, unit: MassUnit) => (unit === "lb" ? value * 0.45359237 : value);
const format = (value: number, digits = 2) =>
  value.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });

function calculateTwrState(values: {
  calculationType: CalculationType;
  thrust: string;
  mass: string;
  twr: string;
  thrustUnit: ThrustUnit;
  massUnit: MassUnit;
}): { results: TWRResult | null; error: string | null } {
  try {
    const thrust = thrustToN(Number.parseFloat(values.thrust), values.thrustUnit);
    const mass = massToKg(Number.parseFloat(values.mass), values.massUnit);
    const twr = Number.parseFloat(values.twr);
    if (values.calculationType === "twr") {
      if ([thrust, mass].some(Number.isNaN)) throw new Error("Enter valid thrust and mass values.");
      return { results: calculateTWR(thrust, mass), error: null };
    }
    if (values.calculationType === "thrust") {
      if ([twr, mass].some(Number.isNaN)) throw new Error("Enter valid TWR and mass values.");
      return { results: calculateRequiredThrust(twr, mass), error: null };
    }
    if ([thrust, twr].some(Number.isNaN)) throw new Error("Enter valid thrust and TWR values.");
    return { results: calculateMaximumMass(thrust, twr), error: null };
  } catch (error) {
    return {
      results: null,
      error: error instanceof Error ? error.message : "Unable to calculate thrust-to-weight ratio.",
    };
  }
}

export default function TWRCalculatorPage() {
  const [calculationType, setCalculationType] = useState<CalculationType>("twr");
  const [thrust, setThrust] = useState("100000");
  const [mass, setMass] = useState("10000");
  const [twr, setTwr] = useState("1.0");
  const [thrustUnit, setThrustUnit] = useState<ThrustUnit>("N");
  const [massUnit, setMassUnit] = useState<MassUnit>("kg");
  const { results, error } = calculateTwrState({ calculationType, thrust, mass, twr, thrustUnit, massUnit });

  return (
    <ToolPage toolKey="thrust-to-weight-ratio">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="twr-solve-for">Solve for</FieldLabel>
            <ToggleGroup
              aria-labelledby="twr-solve-for"
              className="grid w-full grid-cols-3"
              spacing={0}
              variant="outline"
              value={[calculationType]}
              onValueChange={(values) => values[0] && setCalculationType(values[0] as CalculationType)}
            >
              <ToggleGroupItem value="twr">TWR</ToggleGroupItem>
              <ToggleGroupItem value="thrust">Thrust</ToggleGroupItem>
              <ToggleGroupItem value="mass">Mass</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          {calculationType !== "thrust" && (
            <ToolQuantityField
              id="twr-thrust"
              label="Thrust"
              value={thrust}
              onChange={(event) => setThrust(event.target.value)}
              unit={thrustUnit}
              units={thrustUnits}
              onUnitChange={(value) => setThrustUnit(value as ThrustUnit)}
            />
          )}
          {calculationType !== "mass" && (
            <ToolQuantityField
              id="twr-mass"
              label="Mass"
              value={mass}
              onChange={(event) => setMass(event.target.value)}
              unit={massUnit}
              units={massUnits}
              onUnitChange={(value) => setMassUnit(value as MassUnit)}
            />
          )}
          {calculationType !== "twr" && (
            <ToolNumberField
              id="twr-ratio"
              label="Desired thrust-to-weight ratio"
              value={twr}
              step="0.1"
              onChange={(event) => setTwr(event.target.value)}
            />
          )}
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Thrust-to-weight result">
        {results ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Thrust and weight balance"
              label={`TWR ${format(results.twr, 3)}`}
              description="The existing force-balance view relates thrust, weight, hover capability, and ideal vertical acceleration."
            >
              <TWRVisualization result={results} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Thrust-to-weight ratio"
                value={format(results.twr, 3)}
                detail={results.flightCapability}
              />
              <ToolMetric
                icon={PlaneTakeoff}
                label="Vertical flight"
                value={results.isCapableOfVerticalFlight ? "Capable" : "Not capable"}
                detail="Ideal Earth-gravity force balance"
              />
              <ToolMetric
                icon={Scale}
                label="Thrust"
                value={`${format(results.thrust, 0)} N`}
                detail={`${format(results.thrustPerMass)} N/kg`}
              />
              <ToolMetric
                icon={Weight}
                label="Vehicle mass"
                value={`${format(results.mass, 0)} kg`}
                detail={`${format(results.weight, 0)} N weight`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the thrust-and-weight visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
