"use client";

import { convertToolInput } from "../../components/tool-canonical-number-field";

import { useToolUnits } from "../../components/use-tool-units";
import {
  ArrowLeft,
  ArrowUp,
  ChartNoAxesCombined,
  Gauge,
  RectangleHorizontal,
  Ruler,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";

import {
  calculateLiftAndDrag,
  calculateLiftDragCurve,
  getAirfoilTypes,
  type FlightConditions,
  type LiftDragResult,
} from "@packages/backend/tools/logic/lift-drag";
import { Ft2toM2, FttoM, MStoKMH, MStoKnots, MtoFt } from "@packages/backend/utils/conversions";
import { Alert, AlertDescription, AlertTitle } from "@packages/ui/components/ui/alert";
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
  ToolQuantityField,
  ToolVisual,
} from "../../components/tool-page";
import { LiftDragVisualization } from "./visualization";

type VelocityUnit = "m/s" | "km/h" | "knot";
type AltitudeUnit = "m" | "ft";
type AreaUnit = "m2" | "ft2";
type LengthUnit = "m" | "ft";

const velocityUnitOptions = [
  { value: "m/s", label: "m/s" },
  { value: "km/h", label: "km/h" },
  { value: "knot", label: "knots" },
];
const altitudeUnitOptions = [
  { value: "m", label: "m" },
  { value: "ft", label: "ft" },
];
const areaUnitOptions = [
  { value: "m2", label: "m²" },
  { value: "ft2", label: "ft²" },
];

function velocityToMs(value: number, unit: VelocityUnit) {
  if (unit === "km/h") return value / 3.6;
  if (unit === "knot") return value * 0.5144;
  return value;
}

function altitudeToMeters(value: number, unit: AltitudeUnit) {
  return unit === "ft" ? FttoM(value) : value;
}

function areaToM2(value: number, unit: AreaUnit) {
  return unit === "ft2" ? Ft2toM2(value) : value;
}

function lengthToMeters(value: number, unit: LengthUnit) {
  return unit === "ft" ? FttoM(value) : value;
}

function formatNumber(value: number, decimals = 2) {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function calculateLiftDragState(values: {
  velocity: string;
  altitude: string;
  angleOfAttack: string;
  wingArea: string;
  wingSpan: string;
  airfoilType: string;
  velocityUnit: VelocityUnit;
  altitudeUnit: AltitudeUnit;
  areaUnit: AreaUnit;
  lengthUnit: LengthUnit;
  customClMax: string;
  customCl0: string;
  customCd0: string;
  customOswaldEfficiency: string;
}): { results: LiftDragResult | null; error: string | null } {
  try {
    if (!values.velocity || !values.altitude || !values.angleOfAttack || !values.wingArea || !values.wingSpan) {
      throw new Error("Please fill in all required fields.");
    }

    const velocity = velocityToMs(Number.parseFloat(values.velocity), values.velocityUnit);
    const altitude = altitudeToMeters(Number.parseFloat(values.altitude), values.altitudeUnit);
    const angleOfAttack = Number.parseFloat(values.angleOfAttack);
    const wingArea = areaToM2(Number.parseFloat(values.wingArea), values.areaUnit);
    const wingSpan = lengthToMeters(Number.parseFloat(values.wingSpan), values.lengthUnit);
    if ([velocity, altitude, angleOfAttack, wingArea, wingSpan].some(Number.isNaN)) {
      throw new Error("Please enter valid numbers for all fields.");
    }
    if (velocity <= 0) throw new Error("Velocity must be positive.");
    if (altitude < 0) throw new Error("Altitude cannot be negative.");
    if (wingArea <= 0) throw new Error("Wing area must be positive.");
    if (wingSpan <= 0) throw new Error("Wing span must be positive.");

    const custom = values.airfoilType === "custom";
    const customValues = [
      Number.parseFloat(values.customClMax),
      Number.parseFloat(values.customCl0),
      Number.parseFloat(values.customCd0),
      Number.parseFloat(values.customOswaldEfficiency),
    ];
    if (custom && customValues.some(Number.isNaN)) throw new Error("Enter valid custom airfoil coefficients.");

    const conditions: FlightConditions = {
      velocity,
      altitude,
      angleOfAttack,
      wingArea,
      wingSpan,
      aspectRatio: (wingSpan * wingSpan) / wingArea,
      airfoilType: values.airfoilType,
      customClMax: custom ? customValues[0] : undefined,
      customCl0: custom ? customValues[1] : undefined,
      customCd0: custom ? customValues[2] : undefined,
      customOswaldEfficiency: custom ? customValues[3] : undefined,
    };

    return { results: calculateLiftAndDrag(conditions), error: null };
  } catch (error) {
    return {
      results: null,
      error: error instanceof Error ? error.message : "Unable to calculate lift and drag.",
    };
  }
}

export default function LiftDragCalculatorPage() {
  const displayUnits = useToolUnits();
  const [velocity, setVelocity] = useState(() =>
    String(
      Number(displayUnits.value(50, "m/s", displayUnits.unitSystem === "imperial" ? "knot" : "m/s").toPrecision(12)),
    ),
  );
  const [altitude, setAltitude] = useState(() =>
    String(Number(displayUnits.value(1000, "m", undefined).toPrecision(12))),
  );
  const [angleOfAttack, setAngleOfAttack] = useState("5");
  const [wingArea, setWingArea] = useState(() =>
    String(Number(displayUnits.value(16, "m2", undefined).toPrecision(12))),
  );
  const [wingSpan, setWingSpan] = useState(() => String(Number(displayUnits.value(8, "m", undefined).toPrecision(12))));
  const [airfoilType, setAirfoilType] = useState("naca-2412");
  const [velocityUnit, setVelocityUnit] = useState<VelocityUnit>(
    () => (displayUnits.unitSystem === "imperial" ? "knot" : "m/s") as VelocityUnit,
  );
  const [altitudeUnit, setAltitudeUnit] = useState<AltitudeUnit>(() => displayUnits.unit("m") as AltitudeUnit);
  const [areaUnit, setAreaUnit] = useState<AreaUnit>(() => displayUnits.unit("m2") as AreaUnit);
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>(() => displayUnits.unit("m") as LengthUnit);
  const [customClMax, setCustomClMax] = useState("1.4");
  const [customCl0, setCustomCl0] = useState("0.25");
  const [customCd0, setCustomCd0] = useState("0.006");
  const [customOswaldEfficiency, setCustomOswaldEfficiency] = useState("0.85");
  const customAirfoil = airfoilType === "custom";
  const airfoilOptions = getAirfoilTypes();

  const { results, error } = calculateLiftDragState({
    velocity,
    altitude,
    angleOfAttack,
    wingArea,
    wingSpan,
    airfoilType,
    velocityUnit,
    altitudeUnit,
    areaUnit,
    lengthUnit,
    customClMax,
    customCl0,
    customCd0,
    customOswaldEfficiency,
  });
  const angleOfAttackNumber = Number.parseFloat(angleOfAttack);
  const curve =
    results && Number.isFinite(angleOfAttackNumber)
      ? calculateLiftDragCurve(
          {
            velocity: results.velocity,
            altitude: results.altitude,
            wingArea: results.wingArea,
            wingSpan: results.wingSpan,
            aspectRatio: results.aspectRatio,
            airfoilType,
            customClMax: customAirfoil ? Number.parseFloat(customClMax) : undefined,
            customCl0: customAirfoil ? Number.parseFloat(customCl0) : undefined,
            customCd0: customAirfoil ? Number.parseFloat(customCd0) : undefined,
            customOswaldEfficiency: customAirfoil ? Number.parseFloat(customOswaldEfficiency) : undefined,
          },
          { min: -5, max: Math.max(22, results.stallAngle + 6), steps: 36 },
        )
      : null;

  return (
    <ToolPage toolKey="lift-drag">
      <ToolConsole>
        <div className="grid gap-6">
          <ControlSection title="Flight conditions">
            <FieldGroup>
              <ToolQuantityField
                id="lift-drag-velocity"
                label="Velocity"
                value={velocity}
                onChange={(event) => setVelocity(event.target.value)}
                unit={velocityUnit}
                units={velocityUnitOptions}
                onUnitChange={(unit) => {
                  if (!unit) return;
                  setVelocity((current) => convertToolInput(current, velocityUnit, unit));
                  setVelocityUnit(unit as VelocityUnit);
                }}
              />
              <ToolQuantityField
                id="lift-drag-altitude"
                label="Altitude"
                value={altitude}
                min="0"
                onChange={(event) => setAltitude(event.target.value)}
                unit={altitudeUnit}
                units={altitudeUnitOptions}
                onUnitChange={(unit) => {
                  if (!unit) return;
                  setAltitude((current) => convertToolInput(current, altitudeUnit, unit));
                  setAltitudeUnit(unit as AltitudeUnit);
                }}
              />
              <ToolNumberField
                id="lift-drag-angle"
                label="Angle of attack"
                unit="deg"
                value={angleOfAttack}
                step="0.1"
                onChange={(event) => setAngleOfAttack(event.target.value)}
              />
            </FieldGroup>
          </ControlSection>

          <ControlSection title="Wing geometry">
            <FieldGroup>
              <ToolQuantityField
                id="lift-drag-area"
                label="Wing area"
                value={wingArea}
                min="0"
                onChange={(event) => setWingArea(event.target.value)}
                unit={areaUnit}
                units={areaUnitOptions}
                onUnitChange={(unit) => {
                  if (!unit) return;
                  setWingArea((current) => convertToolInput(current, areaUnit, unit));
                  setAreaUnit(unit as AreaUnit);
                }}
              />
              <ToolQuantityField
                id="lift-drag-span"
                label="Wing span"
                value={wingSpan}
                min="0"
                onChange={(event) => setWingSpan(event.target.value)}
                unit={lengthUnit}
                units={altitudeUnitOptions}
                onUnitChange={(unit) => {
                  if (!unit) return;
                  setWingSpan((current) => convertToolInput(current, lengthUnit, unit));
                  setLengthUnit(unit as LengthUnit);
                }}
              />
            </FieldGroup>
          </ControlSection>

          <ControlSection title="Airfoil">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="lift-drag-airfoil">Airfoil type</FieldLabel>
                <Select
                  items={airfoilOptions.map((option) => ({
                    label: option.value === "custom" ? "Custom" : option.label,
                    value: option.value,
                  }))}
                  value={airfoilType}
                  onValueChange={(value) => value !== null && setAirfoilType(value)}
                >
                  <SelectTrigger id="lift-drag-airfoil" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {airfoilOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.value === "custom" ? "Custom" : option.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              {customAirfoil && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <ToolNumberField
                    id="lift-drag-cl-max"
                    label="Maximum CL"
                    value={customClMax}
                    step="0.1"
                    onChange={(event) => setCustomClMax(event.target.value)}
                  />
                  <ToolNumberField
                    id="lift-drag-cl-zero"
                    label="Zero-angle CL"
                    value={customCl0}
                    step="0.01"
                    onChange={(event) => setCustomCl0(event.target.value)}
                  />
                  <ToolNumberField
                    id="lift-drag-cd-zero"
                    label="Zero-lift CD"
                    value={customCd0}
                    step="0.001"
                    onChange={(event) => setCustomCd0(event.target.value)}
                  />
                  <ToolNumberField
                    id="lift-drag-oswald"
                    label="Oswald efficiency"
                    value={customOswaldEfficiency}
                    min="0"
                    max="1"
                    step="0.01"
                    onChange={(event) => setCustomOswaldEfficiency(event.target.value)}
                  />
                </div>
              )}
            </FieldGroup>
          </ControlSection>
        </div>

        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="lift-drag result">
        {results && curve ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Aerodynamic forces and coefficients"
              label={`${formatNumber(angleOfAttackNumber, 1)} deg AOA`}
              description="The existing force balance and coefficient curve show the selected operating point and stall boundary."
            >
              <LiftDragVisualization
                result={results}
                curve={curve}
                angleOfAttack={angleOfAttackNumber}
                airfoilType={airfoilType}
              />
            </ToolVisual>

            <Separator />

            <ToolMetrics>
              <ToolMetric
                icon={ArrowUp}
                label="Lift force"
                value={`${displayUnits.format(results.lift, "N", 2)}`}
                detail={`CL ${formatNumber(results.cl, 3)}`}
              />
              <ToolMetric
                icon={ArrowLeft}
                label="Drag force"
                value={`${displayUnits.format(results.drag, "N", 2)}`}
                detail={`CD ${formatNumber(results.cd, 4)}`}
              />
              <ToolMetric
                icon={ChartNoAxesCombined}
                label="Lift/drag ratio"
                value={formatNumber(results.clCd, 1)}
                detail={`Maximum ${formatNumber(results.maxLiftToDragRatio, 1)}`}
              />
              <ToolMetric
                icon={Gauge}
                label="Stall speed"
                value={`${displayUnits.format(results.stallSpeed, "m/s", 2, velocityUnit)}`}
                detail={`${displayUnits.format(MStoKMH(results.stallSpeed), "km/h", 2)}`}
              />
              <ToolMetric
                icon={Ruler}
                label="Optimal angle of attack"
                value={`${formatNumber(results.optimalAngleOfAttack, 1)} deg`}
                detail="For maximum lift/drag ratio"
              />
              <ToolMetric
                icon={RectangleHorizontal}
                label="Aspect ratio"
                value={formatNumber(results.aspectRatio, 1)}
                detail="Span squared divided by area"
              />
            </ToolMetrics>

            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <InlineResult
                label="Velocity"
                value={`${displayUnits.format(results.velocity, "m/s", 2, velocityUnit)}`}
                detail={`${displayUnits.format(MStoKMH(results.velocity), "km/h", 2)}, ${formatNumber(MStoKnots(results.velocity))} knots`}
              />
              <InlineResult
                label="Altitude"
                value={`${displayUnits.format(results.altitude, "m", 2, altitudeUnit)}`}
                detail={`${formatNumber(MtoFt(results.altitude))} ft`}
              />
              <InlineResult
                label="Air density"
                value={displayUnits.format(results.density, "kg/m3", 4)}
                detail={`Dynamic pressure ${displayUnits.format(results.dynamicPressure, "Pa", 2)}`}
              />
              <InlineResult
                label="Airfoil"
                value={results.airfoilName}
                detail={`CL max ${formatNumber(results.clMax, 2)}, CD0 ${formatNumber(results.cd0, 4)}`}
              />
            </div>

            {results.warnings.length > 0 && (
              <Alert>
                <TriangleAlert />
                <AlertTitle>Model warning</AlertTitle>
                <AlertDescription>
                  <ul className="space-y-1">
                    {results.warnings.map((warning) => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the lift and drag visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}

function ControlSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-foreground mb-4 text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function InlineResult({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className="text-foreground mt-1 font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs">{detail}</p>
    </div>
  );
}
