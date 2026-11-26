"use client";

import { ToolCanonicalNumberField } from "../../components/tool-canonical-number-field";

import { convertToolInput } from "../../components/tool-canonical-number-field";

import { useToolUnits } from "../../components/use-tool-units";
import { Droplets, Gauge, MoveHorizontal, Ruler } from "lucide-react";
import { useState } from "react";

import {
  calculateReynoldsNumber,
  calculateReynoldsNumberKinematic,
  FLUID_PROPERTIES,
  type FluidProperty,
  type ReynoldsNumberResult,
} from "@packages/backend/tools/logic/reynolds-number";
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
import Visualization from "./visualization";

type CalculationMethod = "standard" | "kinematic";
type FlowType = "external" | "internal";
type VelocityUnit = "m/s" | "km/h" | "ft/s" | "knot";
type LengthUnit = "m" | "cm" | "mm" | "in" | "ft";

const velocityUnits = [
  { value: "m/s", label: "m/s" },
  { value: "km/h", label: "km/h" },
  { value: "ft/s", label: "ft/s" },
  { value: "knot", label: "knots" },
];
const lengthUnits = ["m", "cm", "mm", "in", "ft"].map((value) => ({ value, label: value }));
const fluidOptions = Object.entries(FLUID_PROPERTIES).map(([value, fluid]) => ({ value, label: fluid.name }));
const velocityToMps = (value: number, unit: VelocityUnit) =>
  unit === "km/h" ? value / 3.6 : unit === "ft/s" ? value * 0.3048 : unit === "knot" ? value * 0.5144 : value;
const lengthToMeters = (value: number, unit: LengthUnit) =>
  unit === "cm"
    ? value / 100
    : unit === "mm"
      ? value / 1000
      : unit === "in"
        ? value * 0.0254
        : unit === "ft"
          ? value * 0.3048
          : value;
const formatScientific = (value: number) =>
  value === 0
    ? "0"
    : Math.abs(value) < 0.001 || Math.abs(value) >= 10000
      ? value.toExponential(4)
      : value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 });

function calculateReynoldsState(values: {
  velocity: string;
  velocityUnit: VelocityUnit;
  characteristicLength: string;
  lengthUnit: LengthUnit;
  density: string;
  dynamicViscosity: string;
  kinematicViscosity: string;
  fluidType: string;
  calculationMethod: CalculationMethod;
  flowType: FlowType;
  useCustomFluid: boolean;
}): { results: ReynoldsNumberResult | null; error: string | null } {
  try {
    const velocity = velocityToMps(Number.parseFloat(values.velocity), values.velocityUnit);
    const length = lengthToMeters(Number.parseFloat(values.characteristicLength), values.lengthUnit);
    if ([velocity, length].some(Number.isNaN)) throw new Error("Enter valid velocity and length values.");
    const isInternal = values.flowType === "internal";
    const fluid = FLUID_PROPERTIES[values.fluidType as keyof typeof FLUID_PROPERTIES] as FluidProperty;
    const fluidName = values.useCustomFluid ? "Custom" : fluid.name;
    if (values.calculationMethod === "standard") {
      const density = Number.parseFloat(values.density);
      const viscosity = Number.parseFloat(values.dynamicViscosity);
      if ([density, viscosity].some(Number.isNaN)) throw new Error("Enter valid density and viscosity values.");
      return {
        results: calculateReynoldsNumber(velocity, length, density, viscosity, isInternal, fluidName),
        error: null,
      };
    }
    const viscosity = Number.parseFloat(values.kinematicViscosity);
    if (Number.isNaN(viscosity)) throw new Error("Enter a valid kinematic viscosity.");
    return {
      results: calculateReynoldsNumberKinematic(
        velocity,
        length,
        viscosity,
        fluidName,
        values.useCustomFluid ? 0 : fluid.density,
        values.useCustomFluid ? 0 : fluid.dynamicViscosity,
        isInternal,
      ),
      error: null,
    };
  } catch (error) {
    return { results: null, error: error instanceof Error ? error.message : "Unable to calculate Reynolds number." };
  }
}

export default function ReynoldsCalculatorPage() {
  const displayUnits = useToolUnits();
  const [velocity, setVelocity] = useState(() =>
    String(Number(displayUnits.value(100, "m/s", undefined).toPrecision(12))),
  );
  const [characteristicLength, setCharacteristicLength] = useState(() =>
    String(Number(displayUnits.value(1, "m", undefined).toPrecision(12))),
  );
  const [density, setDensity] = useState("1.225");
  const [dynamicViscosity, setDynamicViscosity] = useState("0.00001789");
  const [kinematicViscosity, setKinematicViscosity] = useState("0.0000146");
  const [fluidType, setFluidType] = useState("air");
  const [calculationMethod, setCalculationMethod] = useState<CalculationMethod>("standard");
  const [flowType, setFlowType] = useState<FlowType>("external");
  const [velocityUnit, setVelocityUnit] = useState<VelocityUnit>(() => displayUnits.unit("m/s") as VelocityUnit);
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>(() => displayUnits.unit("m") as LengthUnit);
  const [useCustomFluid, setUseCustomFluid] = useState(false);

  const handleFluidChange = (key: string) => {
    const fluid = FLUID_PROPERTIES[key as keyof typeof FLUID_PROPERTIES];
    setFluidType(key);
    if (key === "custom") return setUseCustomFluid(true);
    setDensity(fluid.density.toString());
    setDynamicViscosity(fluid.dynamicViscosity.toString());
    setKinematicViscosity(fluid.kinematicViscosity.toString());
    setUseCustomFluid(false);
  };
  const { results, error } = calculateReynoldsState({
    velocity,
    velocityUnit,
    characteristicLength,
    lengthUnit,
    density,
    dynamicViscosity,
    kinematicViscosity,
    fluidType,
    calculationMethod,
    flowType,
    useCustomFluid,
  });

  return (
    <ToolPage toolKey="reynolds-number">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="reynolds-flow-type">Flow type</FieldLabel>
            <ToggleGroup
              aria-labelledby="reynolds-flow-type"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[flowType]}
              onValueChange={(values) => values[0] && setFlowType(values[0] as FlowType)}
            >
              <ToggleGroupItem value="external">External</ToggleGroupItem>
              <ToggleGroupItem value="internal">Internal</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          <Field>
            <FieldLabel id="reynolds-method">Calculation method</FieldLabel>
            <ToggleGroup
              aria-labelledby="reynolds-method"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[calculationMethod]}
              onValueChange={(values) => values[0] && setCalculationMethod(values[0] as CalculationMethod)}
            >
              <ToggleGroupItem value="standard">ρvL/μ</ToggleGroupItem>
              <ToggleGroupItem value="kinematic">vL/ν</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          <ToolQuantityField
            id="reynolds-velocity"
            label="Velocity"
            value={velocity}
            onChange={(event) => setVelocity(event.target.value)}
            unit={velocityUnit}
            units={velocityUnits}
            onUnitChange={(value) => {
              if (!value) return;
              setVelocity((current) => convertToolInput(current, velocityUnit, value));
              setVelocityUnit(value as VelocityUnit);
            }}
          />
          <ToolQuantityField
            id="reynolds-length"
            label={flowType === "external" ? "Characteristic length" : "Hydraulic diameter"}
            value={characteristicLength}
            onChange={(event) => setCharacteristicLength(event.target.value)}
            unit={lengthUnit}
            units={lengthUnits}
            onUnitChange={(value) => {
              if (!value) return;
              setCharacteristicLength((current) => convertToolInput(current, lengthUnit, value));
              setLengthUnit(value as LengthUnit);
            }}
          />
          <Field>
            <FieldLabel htmlFor="reynolds-fluid">Fluid</FieldLabel>
            <Select
              items={fluidOptions}
              value={fluidType}
              onValueChange={(value) => value !== null && handleFluidChange(value)}
            >
              <SelectTrigger id="reynolds-fluid" className="w-full">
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
          {calculationMethod === "standard" ? (
            <>
              <ToolCanonicalNumberField
                id="reynolds-density"
                label="Density"
                canonicalUnit="kg/m³"
                value={density}
                disabled={!useCustomFluid}
                onValueChange={setDensity}
              />
              <ToolNumberField
                id="reynolds-dynamic-viscosity"
                label="Dynamic viscosity"
                unit="kg/(m·s)"
                value={dynamicViscosity}
                disabled={!useCustomFluid}
                onChange={(event) => setDynamicViscosity(event.target.value)}
              />
            </>
          ) : (
            <ToolNumberField
              id="reynolds-kinematic-viscosity"
              label="Kinematic viscosity"
              unit="m²/s"
              value={kinematicViscosity}
              disabled={!useCustomFluid}
              onChange={(event) => setKinematicViscosity(event.target.value)}
            />
          )}
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Reynolds number result">
        {results ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Flow regime map"
              label={results.flowRegime}
              description="The existing map places the calculated Reynolds number within the appropriate external- or internal-flow regime."
            >
              <Visualization result={results} isInternal={flowType === "internal"} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Reynolds number"
                value={formatScientific(results.reynoldsNumber)}
                detail={`${results.flowRegime} flow`}
              />
              <ToolMetric
                icon={MoveHorizontal}
                label="Velocity"
                value={`${displayUnits.format(results.velocity, "m/s", 2, velocityUnit)}`}
                detail={`${displayUnits.format(results.velocity * 3.6, "km/h", 2)} · ${formatScientific(results.velocity * 1.94384)} kt`}
              />
              <ToolMetric
                icon={Ruler}
                label={flowType === "external" ? "Characteristic length" : "Hydraulic diameter"}
                value={`${displayUnits.format(results.characteristicLength, "m", 2, lengthUnit)}`}
                detail={`${displayUnits.format(results.characteristicLength * 100, "cm", 2)}`}
              />
              <ToolMetric
                icon={Droplets}
                label="Fluid"
                value={results.fluidName}
                detail={
                  results.usedKinematicFormula ? "Using kinematic viscosity" : "Using density and dynamic viscosity"
                }
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the flow-regime visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
