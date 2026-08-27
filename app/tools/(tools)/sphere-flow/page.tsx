"use client";

import { Activity, Droplets, Gauge, Ruler, Waves, Wind } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  calculateSphereFlow,
  generateDragCoefficientTable,
  type FlowConditions,
  type SphereFlowResult,
} from "@packages/backend/tools/logic/sphere-flow";
import { Checkbox } from "@packages/ui/components/ui/checkbox";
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
  ToolOutput,
  ToolPage,
  ToolQuantityField,
  ToolVisual,
} from "../../components/tool-page";
import { useToolUnitPreference } from "../../components/use-tool-unit-preference";
import { SphereFlowVisualization } from "./visualization";

type VelocityUnit = "m/s" | "km/h" | "kt";
type LengthUnit = "m" | "ft";
type TemperatureUnit = "°C" | "°F" | "K";
const velocityUnits = ["m/s", "km/h", "kt"].map((value) => ({ value, label: value }));
const lengthUnits = ["m", "ft"].map((value) => ({ value, label: value }));
const temperatureUnits = ["°C", "°F", "K"].map((value) => ({ value, label: value }));
const fluidOptions = [
  { label: "Air", value: "air" },
  { label: "Water", value: "water" },
  { label: "Custom", value: "custom" },
];
const formatInputValue = (value: number) =>
  Number.isInteger(value) ? value.toString() : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
const format = (value: number, digits = 4) =>
  value === 0 ? "0" : Math.abs(value) < 0.001 ? value.toExponential(digits) : value.toFixed(digits);
const velocityToMps = (value: number, unit: VelocityUnit) =>
  unit === "km/h" ? value / 3.6 : unit === "kt" ? value * 0.514444 : value;
const lengthToM = (value: number, unit: LengthUnit) => (unit === "ft" ? value * 0.3048 : value);
const temperatureToK = (value: number, unit: TemperatureUnit) =>
  unit === "°C" ? value + 273.15 : unit === "°F" ? (value - 32) * (5 / 9) + 273.15 : value;
const flowRegime = (reynolds: number) =>
  reynolds < 1
    ? "Stokes flow"
    : reynolds < 10
      ? "Low Reynolds number"
      : reynolds < 100
        ? "Transitional flow"
        : reynolds < 1000
          ? "Subcritical flow"
          : reynolds < 200000
            ? "Critical flow"
            : "Supercritical flow";

function calculateSphereState(values: {
  sphereDiameter: string;
  flowVelocity: string;
  temperature: string;
  lengthUnit: LengthUnit;
  velocityUnit: VelocityUnit;
  temperatureUnit: TemperatureUnit;
  fluidType: string;
}): { results: SphereFlowResult | null; error: string | null } {
  try {
    const diameter = Number.parseFloat(values.sphereDiameter);
    const velocity = Number.parseFloat(values.flowVelocity);
    const temperature = Number.parseFloat(values.temperature);
    if (!Number.isFinite(diameter) || diameter <= 0) throw new Error("Sphere diameter must be positive.");
    if (!Number.isFinite(velocity) || velocity <= 0) throw new Error("Flow velocity must be positive.");
    if (!Number.isFinite(temperature)) throw new Error("Temperature must be valid.");
    const conditions: FlowConditions = {
      diameter: lengthToM(diameter, values.lengthUnit),
      velocity: velocityToMps(velocity, values.velocityUnit),
      temperature: temperatureToK(temperature, values.temperatureUnit),
      fluidType: values.fluidType as FlowConditions["fluidType"],
    };
    return { results: calculateSphereFlow(conditions), error: null };
  } catch (error) {
    return { results: null, error: error instanceof Error ? error.message : "Unable to calculate sphere flow." };
  }
}

export default function SphereFlowCalculatorPage() {
  const { unitSystem, isResolved } = useToolUnitPreference();
  const hasAppliedPreference = useRef(isResolved);
  const hasEditedInputs = useRef(false);
  const [sphereDiameter, setSphereDiameter] = useState(unitSystem === "imperial" ? "0.33" : "0.1");
  const [flowVelocity, setFlowVelocity] = useState(unitSystem === "imperial" ? "19.44" : "10");
  const [temperature, setTemperature] = useState(unitSystem === "imperial" ? "68" : "20");
  const [fluidType, setFluidType] = useState("air");
  const [velocityUnit, setVelocityUnit] = useState<VelocityUnit>(unitSystem === "imperial" ? "kt" : "m/s");
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>(unitSystem === "imperial" ? "ft" : "m");
  const [temperatureUnit, setTemperatureUnit] = useState<TemperatureUnit>(unitSystem === "imperial" ? "°F" : "°C");
  const [showVisualization, setShowVisualization] = useState(true);
  const [showPressureDistribution, setShowPressureDistribution] = useState(true);
  const [showStreamlines, setShowStreamlines] = useState(true);

  useEffect(() => {
    if (!isResolved || hasAppliedPreference.current || hasEditedInputs.current) return;
    if (unitSystem === "imperial") {
      setSphereDiameter(formatInputValue(0.1 * 3.2808398950131));
      setFlowVelocity(formatInputValue(10 * 1.9438444924406));
      setTemperature("68");
      setLengthUnit("ft");
      setVelocityUnit("kt");
      setTemperatureUnit("°F");
    } else {
      setSphereDiameter("0.1");
      setFlowVelocity("10");
      setTemperature("20");
      setLengthUnit("m");
      setVelocityUnit("m/s");
      setTemperatureUnit("°C");
    }
    hasAppliedPreference.current = true;
  }, [isResolved, unitSystem]);

  const markEdited = () => {
    hasEditedInputs.current = true;
  };
  const { results, error } = calculateSphereState({
    sphereDiameter,
    flowVelocity,
    temperature,
    lengthUnit,
    velocityUnit,
    temperatureUnit,
    fluidType,
  });
  const dragCoefficientTable = results ? generateDragCoefficientTable() : [];

  return (
    <ToolPage toolKey="sphere-flow">
      <ToolConsole>
        <FieldGroup>
          <ToolQuantityField
            id="sphere-diameter"
            label="Sphere diameter"
            value={sphereDiameter}
            onChange={(event) => {
              markEdited();
              setSphereDiameter(event.target.value);
            }}
            unit={lengthUnit}
            units={lengthUnits}
            onUnitChange={(value) => {
              markEdited();
              setLengthUnit(value as LengthUnit);
            }}
          />
          <ToolQuantityField
            id="sphere-velocity"
            label="Flow velocity"
            value={flowVelocity}
            onChange={(event) => {
              markEdited();
              setFlowVelocity(event.target.value);
            }}
            unit={velocityUnit}
            units={velocityUnits}
            onUnitChange={(value) => {
              markEdited();
              setVelocityUnit(value as VelocityUnit);
            }}
          />
          <ToolQuantityField
            id="sphere-temperature"
            label="Temperature"
            value={temperature}
            onChange={(event) => {
              markEdited();
              setTemperature(event.target.value);
            }}
            unit={temperatureUnit}
            units={temperatureUnits}
            onUnitChange={(value) => {
              markEdited();
              setTemperatureUnit(value as TemperatureUnit);
            }}
          />
          <Field>
            <FieldLabel htmlFor="sphere-fluid">Fluid</FieldLabel>
            <Select
              items={fluidOptions}
              value={fluidType}
              onValueChange={(value) => value !== null && setFluidType(value)}
            >
              <SelectTrigger id="sphere-fluid" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {fluidOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>Visual layers</FieldLabel>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={showVisualization}
                onCheckedChange={(checked) => setShowVisualization(checked === true)}
              />
              Flow visualization
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={showPressureDistribution}
                onCheckedChange={(checked) => setShowPressureDistribution(checked === true)}
              />
              Pressure distribution
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={showStreamlines} onCheckedChange={(checked) => setShowStreamlines(checked === true)} />
              Streamlines
            </label>
          </Field>
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Sphere flow result">
        {results ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Flow around a sphere"
              label={flowRegime(results.reynoldsNumber)}
              description="The existing view relates Reynolds number to separation, wake size, pressure distribution, and drag coefficient."
            >
              {showVisualization ? (
                <SphereFlowVisualization
                  result={results}
                  dragCoefficientTable={dragCoefficientTable}
                  showPressureDistribution={showPressureDistribution}
                  showStreamlines={showStreamlines}
                />
              ) : (
                <p className="text-muted-foreground py-12 text-center text-sm">
                  Flow visualization hidden by the layer control.
                </p>
              )}
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Waves}
                label="Flow regime"
                value={flowRegime(results.reynoldsNumber)}
                detail="Set by Reynolds number"
              />
              <ToolMetric icon={Wind} label="Drag coefficient" value={format(results.dragCoefficient)} detail="CD" />
              <ToolMetric
                icon={Gauge}
                label="Drag force"
                value={`${format(results.dragForce, 2)} N`}
                detail="Freestream load"
              />
              <ToolMetric
                icon={Activity}
                label="Reynolds number"
                value={format(results.reynoldsNumber, 2)}
                detail="ρVD/μ"
              />
              <ToolMetric
                icon={Ruler}
                label="Separation angle"
                value={`${format(results.separationAngle, 1)}°`}
                detail="From front stagnation point"
              />
              <ToolMetric
                icon={Droplets}
                label="Fluid density"
                value={`${format(results.fluidDensity, 3)} kg/m³`}
                detail={`${format(results.dynamicViscosity, 6)} Pa·s viscosity`}
              />
              <ToolMetric
                icon={Ruler}
                label="Wake length"
                value={`${format(results.wakeLength, 3)} m`}
                detail="Estimated separated region"
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the sphere-flow visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
