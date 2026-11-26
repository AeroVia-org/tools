"use client";

import { convertToolInput } from "../../components/tool-canonical-number-field";

import { useToolUnits } from "../../components/use-tool-units";

import { useEffect, useRef, useState } from "react";
import {
  FaBalanceScale,
  FaPlaneDeparture,
  FaWeight,
  FaGasPump,
  FaUsers,
  FaRuler,
  FaTachometerAlt,
  FaExclamationTriangle,
  FaInfoCircle,
} from "react-icons/fa";

import {
  calculateAircraftWeight,
  getAircraftCharacteristics,
  getAircraftTypeOptions,
  getMissionCharacteristics,
  getMissionTypeOptions,
  AircraftWeightInputs,
  AircraftWeightResult,
  AircraftType,
  MissionType,
  WeightUnit,
  DistanceUnit,
} from "@packages/backend/tools/logic/aircraft-weight-sizing";
import { Button } from "@packages/ui/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@packages/ui/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/ui/select";
import { Input } from "@packages/ui/components/ui/input";
import { Label } from "@packages/ui/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@packages/ui/components/ui/toggle-group";

import { ToolConsole, ToolEmpty, ToolError, ToolOutput, ToolPage } from "../../components/tool-page";
import { useToolUnitPreference } from "../../components/use-tool-unit-preference";
import Visualization from "./visualization";

type CalculationMode = "fromTakeoffWeight" | "fromEmptyWeight" | "fromMission";
type SpeedUnit = "m/s" | "kt";
type AltitudeUnit = "m" | "ft";

const KT_TO_MPS = 0.51444444444444;
const FT_TO_M = 0.3048;

function speedToMps(value: number, unit: SpeedUnit) {
  return unit === "kt" ? value * KT_TO_MPS : value;
}

function altitudeToM(value: number, unit: AltitudeUnit) {
  return unit === "ft" ? value * FT_TO_M : value;
}

function sourceLabel(source: string) {
  if (source === "override") return "Override";
  if (source === "derived") return "Derived";
  if (source === "mission-range") return "Range-driven";
  if (source === "constrained") return "Constrained";
  return "Preset";
}

function SourceBadge({ source }: { source: string }) {
  return (
    <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[10px] font-medium">
      {sourceLabel(source)}
    </span>
  );
}

export default function AircraftWeightCalculatorPage() {
  const units = useToolUnits();
  const { unitSystem, isResolved: isUnitPreferenceResolved } = useToolUnitPreference();
  const hasAppliedResolvedUnitPreference = useRef(isUnitPreferenceResolved);
  const hasEditedInputs = useRef(false);
  // Input state
  const [calculationMode, setCalculationMode] = useState<CalculationMode>("fromTakeoffWeight");
  const [aircraftType, setAircraftType] = useState<AircraftType>("commercial-airliner");
  const [missionType, setMissionType] = useState<MissionType>("medium-range");
  const [advancedAssumptionsOpen, setAdvancedAssumptionsOpen] = useState(false);

  // Weight inputs
  const [takeoffWeight, setTakeoffWeight] = useState<string>(
    unitSystem === "imperial" ? String(80000 / 0.45359237) : "80000",
  );
  const [emptyWeight, setEmptyWeight] = useState<string>("");
  const [fuelWeight, setFuelWeight] = useState<string>("");
  const [payloadWeight, setPayloadWeight] = useState<string>("");
  const [crewWeight, setCrewWeight] = useState<string>("");

  // Mission inputs
  const [range, setRange] = useState<string>("");
  const [endurance, setEndurance] = useState<string>("");
  const [cruiseSpeed, setCruiseSpeed] = useState<string>("");
  const [cruiseSpeedUnit, setCruiseSpeedUnit] = useState<SpeedUnit>(unitSystem === "imperial" ? "kt" : "m/s");
  const [cruiseAltitude, setCruiseAltitude] = useState<string>("");
  const [cruiseAltitudeUnit, setCruiseAltitudeUnit] = useState<AltitudeUnit>(unitSystem === "imperial" ? "ft" : "m");
  const [liftToDragRatio, setLiftToDragRatio] = useState<string>("");
  const [specificFuelConsumption, setSpecificFuelConsumption] = useState<string>("");
  const [reserveMinutes, setReserveMinutes] = useState<string>("");
  const [wingLoading, setWingLoading] = useState<string>("");
  const [thrustToWeightRatio, setThrustToWeightRatio] = useState<string>("");

  // Units
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(unitSystem === "imperial" ? "lb" : "kg");
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>(unitSystem === "imperial" ? "nm" : "km");

  // Constraint inputs
  const [mtow, setMtow] = useState<string>("");
  const [mzfw, setMzfw] = useState<string>("");
  const [maxFuelCapacity, setMaxFuelCapacity] = useState<string>("");

  useEffect(() => {
    if (!isUnitPreferenceResolved || hasAppliedResolvedUnitPreference.current || hasEditedInputs.current) {
      return;
    }

    setWeightUnit(unitSystem === "imperial" ? "lb" : "kg");
    setDistanceUnit(unitSystem === "imperial" ? "nm" : "km");
    setCruiseSpeedUnit(unitSystem === "imperial" ? "kt" : "m/s");
    setCruiseAltitudeUnit(unitSystem === "imperial" ? "ft" : "m");
    hasAppliedResolvedUnitPreference.current = true;
  }, [isUnitPreferenceResolved, unitSystem]);

  const updateValue = (setter: (value: string) => void) => (value: string) => {
    hasEditedInputs.current = true;
    setter(value);
  };

  const requiredInputError =
    calculationMode === "fromTakeoffWeight" && !takeoffWeight
      ? "Please enter a takeoff weight."
      : calculationMode === "fromEmptyWeight" && !emptyWeight
        ? "Please enter an empty weight."
        : null;

  const { results, error }: { results: AircraftWeightResult | null; error: string | null } = (() => {
    if (requiredInputError) {
      return { results: null, error: requiredInputError };
    }

    try {
      const inputs: AircraftWeightInputs = {
        aircraftType,
        missionType,
        weightUnit,
        distanceUnit,
      };

      // Add weight inputs based on calculation mode
      if (calculationMode === "fromTakeoffWeight" && takeoffWeight) {
        inputs.takeoffWeight = parseFloat(takeoffWeight);
      } else if (calculationMode === "fromEmptyWeight" && emptyWeight) {
        inputs.emptyWeight = parseFloat(emptyWeight);
      }

      // Add optional inputs
      if (fuelWeight) inputs.fuelWeight = parseFloat(fuelWeight);
      if (payloadWeight) inputs.payloadWeight = parseFloat(payloadWeight);
      if (crewWeight) inputs.crewWeight = parseFloat(crewWeight);
      if (range) inputs.range = parseFloat(range);
      if (endurance) inputs.endurance = parseFloat(endurance);
      if (cruiseSpeed) inputs.cruiseSpeed = speedToMps(parseFloat(cruiseSpeed), cruiseSpeedUnit);
      if (cruiseAltitude) inputs.cruiseAltitude = altitudeToM(parseFloat(cruiseAltitude), cruiseAltitudeUnit);
      if (liftToDragRatio) inputs.liftToDragRatio = parseFloat(liftToDragRatio);
      if (specificFuelConsumption) inputs.specificFuelConsumption = parseFloat(specificFuelConsumption);
      if (reserveMinutes) inputs.reserveMinutes = parseFloat(reserveMinutes);
      if (wingLoading) inputs.wingLoading = parseFloat(wingLoading);
      if (thrustToWeightRatio) inputs.thrustToWeightRatio = parseFloat(thrustToWeightRatio);

      // Constraints
      if (mtow) inputs.mtow = parseFloat(mtow);
      if (mzfw) inputs.mzfw = parseFloat(mzfw);
      if (maxFuelCapacity) inputs.maxFuelCapacity = parseFloat(maxFuelCapacity);

      return {
        results: calculateAircraftWeight(inputs),
        error: null,
      };
    } catch (err) {
      return {
        results: null,
        error: err instanceof Error ? err.message : "An unknown error occurred during calculation.",
      };
    }
  })();

  // Get aircraft and mission options
  const aircraftOptions = getAircraftTypeOptions();
  const missionOptions = getMissionTypeOptions();
  const aircraftDefaults = getAircraftCharacteristics(aircraftType);
  const missionDefaults = getMissionCharacteristics(missionType);
  const presetSpecificFuelConsumption = aircraftDefaults.cCruise * missionDefaults.fuelMultiplier;
  const optionalWeightOverrideCount = [fuelWeight, payloadWeight, crewWeight].filter((value) => value.trim()).length;
  const missionOverrideCount = [range, endurance, cruiseSpeed, cruiseAltitude].filter((value) => value.trim()).length;
  const advancedOverrideCount = [
    liftToDragRatio,
    specificFuelConsumption,
    reserveMinutes,
    wingLoading,
    thrustToWeightRatio,
  ].filter((value) => value.trim()).length;
  const parsedOptionalWeights = [fuelWeight, payloadWeight, crewWeight]
    .map((value) => Number.parseFloat(value))
    .filter((value) => Number.isFinite(value) && value > 0);
  const primaryWeightValue =
    calculationMode === "fromTakeoffWeight"
      ? Number.parseFloat(takeoffWeight)
      : calculationMode === "fromEmptyWeight"
        ? Number.parseFloat(emptyWeight)
        : undefined;
  const optionalWeightWarning =
    primaryWeightValue && parsedOptionalWeights.reduce((sum, value) => sum + value, 0) > primaryWeightValue
      ? "Optional weight overrides exceed the current primary weight input. Check the units or reduce one of the overrides."
      : null;
  const modeDescription =
    calculationMode === "fromTakeoffWeight"
      ? "Takeoff weight anchors the breakdown. Missing component weights are estimated from the selected aircraft and mission presets."
      : calculationMode === "fromEmptyWeight"
        ? "Empty weight anchors the estimate. Takeoff weight is inferred from the selected aircraft type's empty-weight fraction."
        : "Mission mode uses the aircraft and mission presets as the anchor, then applies any range, endurance, speed, or altitude overrides you enter.";

  // Format numbers for display
  const formatNumber = (num: number, decimals = 0) => {
    return num.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  };

  // Format percentage
  const formatPercentage = (fraction: number, decimals = 1) => {
    return (fraction * 100).toFixed(decimals);
  };

  return (
    <ToolPage toolKey="aircraft-weight-sizing">
      <ToolConsole>
        {/* Calculation Mode Selection */}
        <Field className="mb-6">
          <FieldLabel id="aircraft-weight-mode">Calculation mode</FieldLabel>
          <ToggleGroup
            aria-labelledby="aircraft-weight-mode"
            className="grid w-full grid-cols-3"
            spacing={0}
            variant="outline"
            value={[calculationMode]}
            onValueChange={(values) => values[0] && setCalculationMode(values[0] as CalculationMode)}
          >
            <ToggleGroupItem value="fromTakeoffWeight">Takeoff</ToggleGroupItem>
            <ToggleGroupItem value="fromEmptyWeight">Empty</ToggleGroupItem>
            <ToggleGroupItem value="fromMission">Mission</ToggleGroupItem>
          </ToggleGroup>
          <FieldDescription>{modeDescription}</FieldDescription>
        </Field>

        {/* Aircraft Type and Mission */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="aircraft-type">Aircraft Type</Label>
            <Select
              items={aircraftOptions}
              value={aircraftType}
              onValueChange={(value) => setAircraftType(value as AircraftType)}
            >
              <SelectTrigger className="mt-1 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {aircraftOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="mission-type">Mission Type</Label>
            <Select
              items={missionOptions}
              value={missionType}
              onValueChange={(value) => setMissionType(value as MissionType)}
            >
              <SelectTrigger className="mt-1 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {missionOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Weight Inputs */}
        <div className="mb-6 space-y-4">
          <h3 className="text-foreground text-lg font-medium">Weight Parameters</h3>

          {/* Takeoff Weight Input */}
          {calculationMode === "fromTakeoffWeight" && (
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <Label htmlFor="takeoff-weight">Takeoff Weight</Label>
                <Input
                  type="number"
                  id="takeoff-weight"
                  value={takeoffWeight}
                  onChange={(e) => updateValue(setTakeoffWeight)(e.target.value)}
                  placeholder="e.g., 80000"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="weight-unit">Unit</Label>
                <Select
                  value={weightUnit}
                  onValueChange={(value) => {
                    hasEditedInputs.current = true;
                    setTakeoffWeight(convertToolInput(takeoffWeight, weightUnit, value as WeightUnit));
                    setEmptyWeight(convertToolInput(emptyWeight, weightUnit, value as WeightUnit));
                    setFuelWeight(convertToolInput(fuelWeight, weightUnit, value as WeightUnit));
                    setPayloadWeight(convertToolInput(payloadWeight, weightUnit, value as WeightUnit));
                    setCrewWeight(convertToolInput(crewWeight, weightUnit, value as WeightUnit));
                    setMtow(convertToolInput(mtow, weightUnit, value as WeightUnit));
                    setMzfw(convertToolInput(mzfw, weightUnit, value as WeightUnit));
                    setMaxFuelCapacity(convertToolInput(maxFuelCapacity, weightUnit, value as WeightUnit));
                    setWeightUnit(value as WeightUnit);
                  }}
                >
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="lb">lb</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Empty Weight Input */}
          {calculationMode === "fromEmptyWeight" && (
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <Label htmlFor="empty-weight">Empty Weight</Label>
                <Input
                  type="number"
                  id="empty-weight"
                  value={emptyWeight}
                  onChange={(e) => updateValue(setEmptyWeight)(e.target.value)}
                  placeholder="e.g., 40000"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="weight-unit">Unit</Label>
                <Select
                  value={weightUnit}
                  onValueChange={(value) => {
                    hasEditedInputs.current = true;
                    setTakeoffWeight(convertToolInput(takeoffWeight, weightUnit, value as WeightUnit));
                    setEmptyWeight(convertToolInput(emptyWeight, weightUnit, value as WeightUnit));
                    setFuelWeight(convertToolInput(fuelWeight, weightUnit, value as WeightUnit));
                    setPayloadWeight(convertToolInput(payloadWeight, weightUnit, value as WeightUnit));
                    setCrewWeight(convertToolInput(crewWeight, weightUnit, value as WeightUnit));
                    setMtow(convertToolInput(mtow, weightUnit, value as WeightUnit));
                    setMzfw(convertToolInput(mzfw, weightUnit, value as WeightUnit));
                    setMaxFuelCapacity(convertToolInput(maxFuelCapacity, weightUnit, value as WeightUnit));
                    setWeightUnit(value as WeightUnit);
                  }}
                >
                  <SelectTrigger className="mt-1 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="lb">lb</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Optional Weight Inputs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="fuel-weight">Fuel Weight (Optional)</Label>
              <Input
                type="number"
                id="fuel-weight"
                value={fuelWeight}
                onChange={(e) => updateValue(setFuelWeight)(e.target.value)}
                placeholder="Auto-calculated"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="payload-weight">Payload Weight (Optional)</Label>
              <Input
                type="number"
                id="payload-weight"
                value={payloadWeight}
                onChange={(e) => updateValue(setPayloadWeight)(e.target.value)}
                placeholder="Auto-calculated"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="crew-weight">Crew Weight (Optional)</Label>
              <Input
                type="number"
                id="crew-weight"
                value={crewWeight}
                onChange={(e) => updateValue(setCrewWeight)(e.target.value)}
                placeholder="Auto-calculated"
                className="mt-1"
              />
            </div>
          </div>

          {optionalWeightWarning ? (
            <div className="border-warning text-warning border-l-2 px-3 py-2 text-sm">
              <div className="flex items-start gap-2">
                <FaExclamationTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{optionalWeightWarning}</p>
              </div>
            </div>
          ) : optionalWeightOverrideCount > 0 ? (
            <div className="text-muted-foreground border-border border-l-2 px-3 py-2 text-sm">
              <div className="flex items-start gap-2">
                <FaInfoCircle className="text-primary mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  Optional weight entries override the preset estimates. The remaining components are still estimated
                  from the selected aircraft and mission fractions.
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Constraints */}
        <div className="mb-6 space-y-4">
          <h3 className="text-foreground text-lg font-medium">Constraints</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="mtow">MTOW</Label>
              <Input
                type="number"
                id="mtow"
                value={mtow}
                onChange={(e) => updateValue(setMtow)(e.target.value)}
                placeholder="e.g., 80000"
                className="mt-1"
              />
              <div className="text-muted-foreground mt-1 text-xs">Maximum Takeoff Weight ({weightUnit})</div>
            </div>
            <div>
              <Label htmlFor="mzfw">MZFW</Label>
              <Input
                type="number"
                id="mzfw"
                value={mzfw}
                onChange={(e) => updateValue(setMzfw)(e.target.value)}
                placeholder="e.g., 60000"
                className="mt-1"
              />
              <div className="text-muted-foreground mt-1 text-xs">Max Zero Fuel Weight ({weightUnit})</div>
            </div>
            <div>
              <Label htmlFor="max-fuel">Max Fuel Capacity</Label>
              <Input
                type="number"
                id="max-fuel"
                value={maxFuelCapacity}
                onChange={(e) => updateValue(setMaxFuelCapacity)(e.target.value)}
                placeholder="e.g., 20000"
                className="mt-1"
              />
              <div className="text-muted-foreground mt-1 text-xs">Usable fuel capacity ({weightUnit})</div>
            </div>
          </div>
        </div>

        {/* Weight Analysis Validation */}
        {results && !results.isValid && (
          <div className="mb-6">
            <div className="border-warning text-warning border-l-2 px-3 py-2">
              <div className="flex items-start gap-3">
                <FaExclamationTriangle className="text-warning mt-0.5 h-4 w-4 shrink-0" />
                <div className="flex-1">
                  <p className="mb-2 text-sm">Weight analysis has issues:</p>
                  <ul className="space-y-1 text-sm">
                    {[...new Set([...results.errors, ...results.warnings])].map((message) => (
                      <li key={message}>• {message}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mission Parameters */}
        <div className="mb-6 space-y-4">
          <h3 className="text-foreground text-lg font-medium">Mission Parameters (Optional)</h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="range">Range</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  id="range"
                  value={range}
                  onChange={(e) => updateValue(setRange)(e.target.value)}
                  placeholder="Auto-calculated"
                  className="mt-1 flex-1"
                />
                <Select
                  value={distanceUnit}
                  onValueChange={(value) => {
                    hasEditedInputs.current = true;
                    setRange(
                      convertToolInput(
                        range,
                        distanceUnit === "nm" ? "nmi" : distanceUnit,
                        value === "nm" ? "nmi" : (value as DistanceUnit),
                      ),
                    );
                    setDistanceUnit(value as DistanceUnit);
                  }}
                >
                  <SelectTrigger className="mt-1 w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="km">km</SelectItem>
                    <SelectItem value="nm">nm</SelectItem>
                    <SelectItem value="mi">mi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="endurance">Endurance (hours)</Label>
              <Input
                type="number"
                id="endurance"
                value={endurance}
                onChange={(e) => updateValue(setEndurance)(e.target.value)}
                placeholder="Auto-calculated"
                className="mt-1"
              />
            </div>

            <div>
              <div className="mb-1 grid grid-cols-[minmax(0,1fr)_5rem] gap-2">
                <div className="min-w-0">
                  <Label htmlFor="cruise-speed">Cruise Speed</Label>
                  <Input
                    type="number"
                    id="cruise-speed"
                    value={cruiseSpeed}
                    onChange={(e) => updateValue(setCruiseSpeed)(e.target.value)}
                    placeholder="Auto-calculated"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="cruise-speed-unit">Unit</Label>
                  <Select
                    value={cruiseSpeedUnit}
                    onValueChange={(value) => {
                      hasEditedInputs.current = true;
                      setCruiseSpeed(convertToolInput(cruiseSpeed, cruiseSpeedUnit, value as SpeedUnit));
                      setCruiseSpeedUnit(value as SpeedUnit);
                    }}
                  >
                    <SelectTrigger id="cruise-speed-unit" className="mt-1 w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="m/s">m/s</SelectItem>
                      <SelectItem value="kt">kt</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1 grid grid-cols-[minmax(0,1fr)_5rem] gap-2">
                <div className="min-w-0">
                  <Label htmlFor="cruise-altitude">Cruise Altitude</Label>
                  <Input
                    type="number"
                    id="cruise-altitude"
                    value={cruiseAltitude}
                    onChange={(e) => updateValue(setCruiseAltitude)(e.target.value)}
                    placeholder="Auto-calculated"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="cruise-altitude-unit">Unit</Label>
                  <Select
                    value={cruiseAltitudeUnit}
                    onValueChange={(value) => {
                      hasEditedInputs.current = true;
                      setCruiseAltitude(convertToolInput(cruiseAltitude, cruiseAltitudeUnit, value as AltitudeUnit));
                      setCruiseAltitudeUnit(value as AltitudeUnit);
                    }}
                  >
                    <SelectTrigger id="cruise-altitude-unit" className="mt-1 w-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="m">m</SelectItem>
                      <SelectItem value="ft">ft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {missionOverrideCount > 0 && (
            <div className="text-muted-foreground border-border border-l-2 px-3 py-2 text-sm">
              <div className="flex items-start gap-2">
                <FaInfoCircle className="text-primary mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  Mission entries override preset mission values where the model uses them. Range drives the fuel
                  estimate; cruise speed and altitude set the cruise performance context.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-foreground text-lg font-medium">
              Advanced assumptions
              {advancedOverrideCount > 0 && (
                <span className="text-muted-foreground ml-2 text-sm font-normal">
                  {advancedOverrideCount} override{advancedOverrideCount > 1 ? "s" : ""}
                </span>
              )}
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAdvancedAssumptionsOpen((open) => !open)}
              aria-expanded={advancedAssumptionsOpen}
            >
              {advancedAssumptionsOpen ? "Close" : "Open"}
            </Button>
          </div>

          {advancedAssumptionsOpen && (
            <>
              <p className="text-muted-foreground text-sm">
                Leave these blank for the selected aircraft and mission presets. Override them when you have a known
                design target or want to run a sensitivity check.
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="lift-to-drag">Lift-to-Drag Ratio</Label>
                  <Input
                    type="number"
                    id="lift-to-drag"
                    value={liftToDragRatio}
                    onChange={(e) => updateValue(setLiftToDragRatio)(e.target.value)}
                    placeholder={`Preset ${aircraftDefaults.liftToDrag}`}
                    className="mt-1"
                  />
                  <div className="text-muted-foreground mt-1 text-xs">Cruise L/D used by the Breguet equations</div>
                </div>

                <div>
                  <Label htmlFor="specific-fuel-consumption">Cruise SFC (1/hr)</Label>
                  <Input
                    type="number"
                    id="specific-fuel-consumption"
                    value={specificFuelConsumption}
                    onChange={(e) => updateValue(setSpecificFuelConsumption)(e.target.value)}
                    placeholder={`Preset ${formatNumber(presetSpecificFuelConsumption, 2)}`}
                    className="mt-1"
                  />
                  <div className="text-muted-foreground mt-1 text-xs">
                    Effective cruise fuel consumption coefficient
                  </div>
                </div>

                <div>
                  <Label htmlFor="reserve-minutes">Reserve Time (min)</Label>
                  <Input
                    type="number"
                    id="reserve-minutes"
                    value={reserveMinutes}
                    onChange={(e) => updateValue(setReserveMinutes)(e.target.value)}
                    placeholder={`Preset ${missionDefaults.reserveLoiterMinutes}`}
                    className="mt-1"
                  />
                  <div className="text-muted-foreground mt-1 text-xs">
                    Loiter reserve included in fuel and endurance
                  </div>
                </div>

                <div>
                  <Label htmlFor="wing-loading">Wing Loading (N/m²)</Label>
                  <Input
                    type="number"
                    id="wing-loading"
                    value={wingLoading}
                    onChange={(e) => updateValue(setWingLoading)(e.target.value)}
                    placeholder={`Preset ${formatNumber(aircraftDefaults.wingLoading)}`}
                    className="mt-1"
                  />
                  <div className="text-muted-foreground mt-1 text-xs">Used for cruise lift coefficient context</div>
                </div>

                <div>
                  <Label htmlFor="thrust-to-weight">Thrust-to-Weight Ratio</Label>
                  <Input
                    type="number"
                    id="thrust-to-weight"
                    value={thrustToWeightRatio}
                    onChange={(e) => updateValue(setThrustToWeightRatio)(e.target.value)}
                    placeholder={`Preset ${formatNumber(aircraftDefaults.thrustToWeightRatio, 2)}`}
                    className="mt-1"
                  />
                  <div className="text-muted-foreground mt-1 text-xs">Reported as an early sizing target</div>
                </div>
              </div>
            </>
          )}
        </div>

        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput>
        {results ? (
          <div className="space-y-6">
            {/* Weight Breakdown Chart */}
            <Visualization result={results} weightUnit={weightUnit} distanceUnit={distanceUnit} />

            <div className="space-y-5 border-t pt-6">
              <h3 className="text-foreground text-sm font-semibold">Weight summary</h3>
              <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                <div className="flex items-start gap-3">
                  <FaWeight className="mt-1 h-5 w-5 shrink-0 text-blue-500" />
                  <div>
                    <div className="text-foreground text-sm font-medium">Takeoff Weight</div>
                    <div className="text-primary text-lg font-semibold">
                      {formatNumber(results.takeoffWeight)} {weightUnit}
                    </div>
                    <div className="text-muted-foreground mt-1 text-xs">Total aircraft weight</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaPlaneDeparture className="mt-1 h-5 w-5 shrink-0 text-green-500" />
                  <div>
                    <div className="text-foreground text-sm font-medium">Empty Weight</div>
                    <div className="text-foreground text-base font-semibold">
                      {formatNumber(results.emptyWeight)} {weightUnit}
                    </div>
                    <div className="text-muted-foreground mt-1 text-xs">
                      {formatPercentage(results.emptyWeightFraction)}% of takeoff weight
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaGasPump className="mt-1 h-5 w-5 shrink-0 text-red-500" />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-foreground text-sm font-medium">Fuel Weight</div>
                      <SourceBadge source={results.assumptionSources.fuelWeight} />
                    </div>
                    <div className="text-foreground text-base font-semibold">
                      {formatNumber(results.fuelWeight)} {weightUnit}
                    </div>
                    <div className="text-muted-foreground mt-1 text-xs">
                      {formatPercentage(results.fuelWeightFraction)}% of takeoff weight
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaUsers className="mt-1 h-5 w-5 shrink-0 text-purple-500" />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-foreground text-sm font-medium">Payload Weight</div>
                      <SourceBadge source={results.assumptionSources.payloadWeight} />
                    </div>
                    <div className="text-foreground text-base font-semibold">
                      {formatNumber(results.payloadWeight)} {weightUnit}
                    </div>
                    <div className="text-muted-foreground mt-1 text-xs">
                      {formatPercentage(results.payloadWeightFraction)}% of takeoff weight
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaBalanceScale className="mt-1 h-5 w-5 shrink-0 text-indigo-500" />
                  <div>
                    <div className="text-foreground text-sm font-medium">Operating Empty Weight</div>
                    <div className="text-foreground text-base font-semibold">
                      {formatNumber(results.emptyWeight + results.crewWeight)} {weightUnit}
                    </div>
                    <div className="text-muted-foreground mt-1 text-xs">Empty weight + crew</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaBalanceScale className="mt-1 h-5 w-5 shrink-0 text-cyan-500" />
                  <div>
                    <div className="text-foreground text-sm font-medium">Zero Fuel Weight</div>
                    <div className="text-foreground text-base font-semibold">
                      {formatNumber(results.emptyWeight + results.payloadWeight)} {weightUnit}
                    </div>
                    <div className="text-muted-foreground mt-1 text-xs">Empty weight + payload</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mission Parameters */}
            <div className="space-y-4 border-t pt-6">
              <h3 className="text-foreground text-sm font-semibold">Mission estimate</h3>
              <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                <div className="flex items-start gap-3">
                  <FaRuler className="mt-1 h-5 w-5 shrink-0 text-blue-600" />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-foreground text-sm font-medium">Range</div>
                      <SourceBadge source={results.assumptionSources.range} />
                    </div>
                    <div className="text-foreground text-lg font-semibold">
                      {formatNumber(results.range)} {distanceUnit}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaTachometerAlt className="mt-1 h-5 w-5 shrink-0 text-green-600" />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-foreground text-sm font-medium">Endurance</div>
                      <SourceBadge source={results.assumptionSources.endurance} />
                    </div>
                    <div className="text-foreground text-lg font-semibold">
                      {formatNumber(results.endurance, 1)} hours
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaTachometerAlt className="mt-1 h-5 w-5 shrink-0 text-orange-600" />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-foreground text-sm font-medium">Cruise Speed</div>
                      <SourceBadge source={results.assumptionSources.cruiseSpeed} />
                    </div>
                    <div className="text-foreground text-lg font-semibold">
                      {units.format(results.cruiseSpeed, "m/s", 2)}
                    </div>
                    <div className="text-muted-foreground mt-1 text-sm">
                      {units.format(results.cruiseSpeed * 3.6, "km/h", 2)}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaRuler className="mt-1 h-5 w-5 shrink-0 text-purple-600" />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-foreground text-sm font-medium">Cruise Altitude</div>
                      <SourceBadge source={results.assumptionSources.cruiseAltitude} />
                    </div>
                    <div className="text-foreground text-lg font-semibold">
                      {units.format(results.cruiseAltitude, "m", 2)}
                    </div>
                    <div className="text-muted-foreground mt-1 text-sm">
                      {units.format(results.cruiseAltitude / 1000, "km", 1)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="space-y-4 border-t pt-6">
              <h3 className="text-foreground text-sm font-semibold">Performance estimate</h3>
              <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                <div className="flex items-start gap-3">
                  <FaBalanceScale className="mt-1 h-5 w-5 shrink-0 text-indigo-600" />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-foreground text-sm font-medium">Wing Loading</div>
                      <SourceBadge source={results.assumptionSources.wingLoading} />
                    </div>
                    <div className="text-foreground text-lg font-semibold">
                      {units.format(results.wingLoading, "N/m²", 2)}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaTachometerAlt className="mt-1 h-5 w-5 shrink-0 text-red-600" />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-foreground text-sm font-medium">Thrust-to-Weight Ratio</div>
                      <SourceBadge source={results.assumptionSources.thrustToWeightRatio} />
                    </div>
                    <div className="text-foreground text-lg font-semibold">
                      {formatNumber(results.thrustToWeightRatio, 2)}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaGasPump className="mt-1 h-5 w-5 shrink-0 text-yellow-600" />
                  <div>
                    <div className="text-foreground text-sm font-medium">Fuel Consumption</div>
                    <div className="text-foreground text-lg font-semibold">
                      {formatNumber(results.fuelConsumption)} {weightUnit}/h
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t pt-6">
              <h3 className="text-foreground text-sm font-semibold">Model assumptions</h3>
              <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                <div className="flex items-start gap-3">
                  <FaPlaneDeparture className="mt-1 h-5 w-5 shrink-0 text-blue-500" />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-foreground text-sm font-medium">Lift-to-Drag Ratio</div>
                      <SourceBadge source={results.assumptionSources.liftToDragRatio} />
                    </div>
                    <div className="text-foreground text-lg font-semibold">
                      {formatNumber(results.liftToDragRatio, 1)}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaGasPump className="mt-1 h-5 w-5 shrink-0 text-red-500" />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-foreground text-sm font-medium">Cruise SFC</div>
                      <SourceBadge source={results.assumptionSources.specificFuelConsumption} />
                    </div>
                    <div className="text-foreground text-lg font-semibold">
                      {formatNumber(results.specificFuelConsumption, 2)} 1/hr
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaTachometerAlt className="mt-1 h-5 w-5 shrink-0 text-cyan-600" />
                  <div>
                    <div className="text-foreground text-sm font-medium">Cruise Lift Coefficient</div>
                    <div className="text-foreground text-lg font-semibold">
                      {formatNumber(results.cruiseLiftCoefficient, 2)}
                    </div>
                    <div className="text-muted-foreground mt-1 text-xs">From ISA density, speed, and wing loading</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaTachometerAlt className="mt-1 h-5 w-5 shrink-0 text-green-600" />
                  <div>
                    <div className="text-foreground text-sm font-medium">Equivalent Airspeed</div>
                    <div className="text-foreground text-lg font-semibold">
                      {units.format(results.equivalentAirspeed, "m/s", 2)}
                    </div>
                    <div className="text-muted-foreground mt-1 text-xs">Dynamic pressure equivalent at sea level</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaRuler className="mt-1 h-5 w-5 shrink-0 text-purple-600" />
                  <div>
                    <div className="text-foreground text-sm font-medium">Dynamic Pressure</div>
                    <div className="text-foreground text-lg font-semibold">
                      {units.format(results.dynamicPressure / 1000, "kPa", 1)}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaInfoCircle className="text-primary mt-1 h-5 w-5 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-foreground text-sm font-medium">Reserve Time</div>
                      <SourceBadge source={results.assumptionSources.reserveMinutes} />
                    </div>
                    <div className="text-foreground text-lg font-semibold">
                      {formatNumber(results.reserveMinutes)} min
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <ToolEmpty>Enter parameters to calculate the aircraft weight breakdown.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
