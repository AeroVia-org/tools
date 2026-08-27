"use client";

import { Activity, Gauge, Ruler, Scale, TableProperties, Thermometer, Waves } from "lucide-react";
import { useState } from "react";

import {
  calculateIsentropicFlow,
  findMachFromAreaRatio,
  findMachFromPressureRatio,
  findMachFromTemperatureRatio,
  generateIsentropicTable,
  type IsentropicFlowResult,
} from "@packages/backend/tools/logic/isentropic-flow";
import { Button } from "@packages/ui/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@packages/ui/components/ui/field";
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
  ToolVisual,
  ToolWide,
} from "../../components/tool-page";
import { IsentropicFlowVisualization } from "./visualization";

type CalculationMode = "mach" | "pressure" | "temperature" | "area";
type FlowRegime = "subsonic" | "supersonic";
type GasType = "air" | "helium" | "argon" | "co2" | "custom";

const GAS_PROPERTIES = {
  air: { name: "Air", gamma: 1.4 },
  helium: { name: "Helium", gamma: 1.667 },
  argon: { name: "Argon", gamma: 1.667 },
  co2: { name: "Carbon dioxide", gamma: 1.289 },
  custom: { name: "Custom gas", gamma: 1.4 },
};

const gasOptions = Object.entries(GAS_PROPERTIES).map(([value, gas]) => ({
  label: value === "custom" ? gas.name : `${gas.name} (gamma = ${gas.gamma})`,
  value: value as GasType,
}));

const flowRegimeOptions = [
  { label: "Subsonic", value: "subsonic" },
  { label: "Supersonic", value: "supersonic" },
];

function formatNumber(value: number | null, decimals = 4) {
  if (value === null || Number.isNaN(value)) return "N/A";
  if (value === 0) return "0";
  if (Math.abs(value) < 0.001 || Math.abs(value) > 10_000) return value.toExponential(decimals);
  return value.toFixed(decimals);
}

function calculateFlowState(values: {
  calculationMode: CalculationMode;
  mach: string;
  pressureRatio: string;
  temperatureRatio: string;
  areaRatio: string;
  flowRegime: FlowRegime;
  gasType: GasType;
  customGamma: string;
}): { results: IsentropicFlowResult | null; error: string | null } {
  try {
    const gamma =
      values.gasType === "custom" ? Number.parseFloat(values.customGamma) : GAS_PROPERTIES[values.gasType].gamma;
    if (Number.isNaN(gamma) || gamma <= 1) throw new Error("Specific heat ratio must be greater than 1.");

    let calculatedMach: number;
    switch (values.calculationMode) {
      case "mach": {
        calculatedMach = Number.parseFloat(values.mach);
        if (Number.isNaN(calculatedMach)) throw new Error("Please enter a valid Mach number.");
        if (calculatedMach < 0) throw new Error("Mach number must be positive.");
        break;
      }
      case "pressure": {
        const ratio = Number.parseFloat(values.pressureRatio);
        if (Number.isNaN(ratio)) throw new Error("Please enter a valid pressure ratio.");
        if (ratio <= 0 || ratio > 1) throw new Error("Pressure ratio must be between 0 and 1.");
        calculatedMach = findMachFromPressureRatio(ratio, gamma);
        break;
      }
      case "temperature": {
        const ratio = Number.parseFloat(values.temperatureRatio);
        if (Number.isNaN(ratio)) throw new Error("Please enter a valid temperature ratio.");
        if (ratio <= 0 || ratio > 1) throw new Error("Temperature ratio must be between 0 and 1.");
        calculatedMach = findMachFromTemperatureRatio(ratio, gamma);
        break;
      }
      case "area": {
        const ratio = Number.parseFloat(values.areaRatio);
        if (Number.isNaN(ratio)) throw new Error("Please enter a valid area ratio.");
        if (ratio < 1) throw new Error("Area ratio must be greater than or equal to 1.");
        calculatedMach = findMachFromAreaRatio(ratio, gamma, values.flowRegime === "supersonic");
        break;
      }
    }

    return { results: calculateIsentropicFlow(calculatedMach, gamma), error: null };
  } catch (error) {
    return {
      results: null,
      error: error instanceof Error ? error.message : "Invalid input. Please check your values.",
    };
  }
}

function buildFlowTable(visible: boolean, gamma: number, steps: number) {
  if (!visible || !Number.isFinite(gamma) || gamma <= 1) return [];
  try {
    return generateIsentropicTable(0.1, 5, steps, gamma);
  } catch {
    return [];
  }
}

export default function IsentropicFlowPage() {
  const [calculationMode, setCalculationMode] = useState<CalculationMode>("mach");
  const [mach, setMach] = useState("2.0");
  const [pressureRatio, setPressureRatio] = useState("0.1278");
  const [temperatureRatio, setTemperatureRatio] = useState("0.5556");
  const [areaRatio, setAreaRatio] = useState("1.687");
  const [flowRegime, setFlowRegime] = useState<FlowRegime>("supersonic");
  const [gasType, setGasType] = useState<GasType>("air");
  const [customGamma, setCustomGamma] = useState("1.4");
  const [showTable, setShowTable] = useState(false);

  const { results, error } = calculateFlowState({
    calculationMode,
    mach,
    pressureRatio,
    temperatureRatio,
    areaRatio,
    flowRegime,
    gasType,
    customGamma,
  });
  const selectedGamma = gasType === "custom" ? Number.parseFloat(customGamma) : GAS_PROPERTIES[gasType].gamma;
  const tableData = buildFlowTable(showTable, selectedGamma, 25);

  return (
    <ToolPage toolKey="isentropic-flow">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="isentropic-calculation-mode">Known property</FieldLabel>
            <ToggleGroup
              aria-labelledby="isentropic-calculation-mode"
              className="grid w-full grid-cols-2 sm:grid-cols-4"
              spacing={0}
              variant="outline"
              value={[calculationMode]}
              onValueChange={(values) => values[0] && setCalculationMode(values[0] as CalculationMode)}
            >
              <ToggleGroupItem value="mach">Mach</ToggleGroupItem>
              <ToggleGroupItem value="pressure">Pressure</ToggleGroupItem>
              <ToggleGroupItem value="temperature">Temperature</ToggleGroupItem>
              <ToggleGroupItem value="area">Area</ToggleGroupItem>
            </ToggleGroup>
          </Field>

          <Field>
            <FieldLabel htmlFor="isentropic-gas">Gas model</FieldLabel>
            <Select items={gasOptions} value={gasType} onValueChange={(value) => setGasType(value as GasType)}>
              <SelectTrigger id="isentropic-gas" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {gasOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          {gasType === "custom" && (
            <ToolNumberField
              id="isentropic-gamma"
              label="Specific heat ratio"
              value={customGamma}
              min="1.001"
              step="0.001"
              onChange={(event) => setCustomGamma(event.target.value)}
            />
          )}

          {calculationMode === "mach" && (
            <ToolNumberField
              id="isentropic-mach"
              label="Mach number"
              value={mach}
              min="0"
              step="0.01"
              onChange={(event) => setMach(event.target.value)}
            />
          )}
          {calculationMode === "pressure" && (
            <ToolNumberField
              id="isentropic-pressure-ratio"
              label="Pressure ratio"
              unit="p/p0"
              value={pressureRatio}
              min="0.0001"
              max="1"
              step="0.0001"
              onChange={(event) => setPressureRatio(event.target.value)}
            />
          )}
          {calculationMode === "temperature" && (
            <ToolNumberField
              id="isentropic-temperature-ratio"
              label="Temperature ratio"
              unit="T/T0"
              value={temperatureRatio}
              min="0.0001"
              max="1"
              step="0.0001"
              onChange={(event) => setTemperatureRatio(event.target.value)}
            />
          )}
          {calculationMode === "area" && (
            <>
              <ToolNumberField
                id="isentropic-area-ratio"
                label="Area ratio"
                unit="A/A*"
                value={areaRatio}
                min="1"
                step="0.01"
                onChange={(event) => setAreaRatio(event.target.value)}
              />
              <Field>
                <FieldLabel htmlFor="isentropic-regime">Flow regime</FieldLabel>
                <Select
                  items={flowRegimeOptions}
                  value={flowRegime}
                  onValueChange={(value) => setFlowRegime(value as FlowRegime)}
                >
                  <SelectTrigger id="isentropic-regime" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {flowRegimeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldDescription>Area ratio has one subsonic and one supersonic solution.</FieldDescription>
              </Field>
            </>
          )}
        </FieldGroup>

        <ToolError message={error} />

        <Button className="mt-5" type="button" variant="outline" onClick={() => setShowTable((visible) => !visible)}>
          <TableProperties />
          {showTable ? "Hide Mach table" : "Show Mach table"}
        </Button>
      </ToolConsole>

      <ToolOutput aria-label="isentropic-flow result">
        {results ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Flow map"
              label={`M ${formatNumber(results.mach, 3)}`}
              description="Nozzle area trades static pressure for velocity along the selected isentropic solution."
            >
              <IsentropicFlowVisualization
                result={results}
                table={generateIsentropicTable(0.1, 5, 50, results.gamma)}
              />
            </ToolVisual>

            <Separator />

            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Mach number"
                value={formatNumber(results.mach, 3)}
                detail={results.mach < 1 ? "Subsonic" : results.mach === 1 ? "Sonic" : "Supersonic"}
              />
              <ToolMetric
                icon={Ruler}
                label="Area ratio"
                value={results.mach === 0 ? "infinity" : formatNumber(results.areaRatio, 3)}
                detail="A/A*, relative to the sonic throat"
              />
              <ToolMetric
                icon={Activity}
                label="Pressure ratio"
                value={formatNumber(results.pressureRatio, 4)}
                detail="p/p0 static to stagnation"
              />
              <ToolMetric
                icon={Thermometer}
                label="Temperature ratio"
                value={formatNumber(results.temperatureRatio, 4)}
                detail="T/T0 static to stagnation"
              />
              <ToolMetric
                icon={Scale}
                label="Density ratio"
                value={formatNumber(results.densityRatio, 4)}
                detail="rho/rho0 static to stagnation"
              />
              <ToolMetric
                icon={Waves}
                label="Pitot pressure ratio"
                value={formatNumber(results.pitotPressureRatio, 4)}
                detail="p02/p0 across a supersonic pitot shock"
              />
            </ToolMetrics>

            <div className="grid gap-4 text-sm sm:grid-cols-3">
              <InlineResult
                label="Specific heat ratio"
                value={`gamma = ${formatNumber(results.gamma, 3)}`}
                detail={GAS_PROPERTIES[gasType].name}
              />
              <InlineResult
                label="Mach angle"
                value={results.machAngle === null ? "Subsonic" : `${formatNumber(results.machAngle, 2)} deg`}
                detail="mu = sin^-1(1/M)"
              />
              <InlineResult
                label="Prandtl-Meyer angle"
                value={`${formatNumber(results.prandtlMeyerAngle, 2)} deg`}
                detail="Isentropic turning limit"
              />
            </div>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the isentropic flow map.</ToolEmpty>
        )}
      </ToolOutput>

      {showTable && tableData.length > 0 && (
        <ToolWide aria-label="Isentropic flow properties table">
          <ToolVisual
            title="Isentropic flow properties"
            label={`${GAS_PROPERTIES[gasType].name}, gamma ${formatNumber(
              gasType === "custom" ? Number.parseFloat(customGamma) : GAS_PROPERTIES[gasType].gamma,
              3,
            )}`}
            description="Reference values from Mach 0.1 through Mach 5 for the selected gas model."
          >
            <div className="border-border max-w-full overflow-x-auto rounded-lg border">
              <table className="divide-border min-w-full divide-y">
                <thead className="bg-muted">
                  <tr>
                    {["M", "p/p0", "T/T0", "rho/rho0", "A/A*"].map((heading) => (
                      <th
                        key={heading}
                        className="text-muted-foreground px-6 py-3 text-left text-xs font-medium tracking-wider uppercase"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-border bg-card divide-y">
                  {tableData.map((row) => (
                    <tr key={row.mach}>
                      <td className="text-foreground px-6 py-4 text-sm whitespace-nowrap">
                        {formatNumber(row.mach, 2)}
                      </td>
                      <td className="text-foreground px-6 py-4 text-sm whitespace-nowrap">
                        {formatNumber(row.pressureRatio, 4)}
                      </td>
                      <td className="text-foreground px-6 py-4 text-sm whitespace-nowrap">
                        {formatNumber(row.temperatureRatio, 4)}
                      </td>
                      <td className="text-foreground px-6 py-4 text-sm whitespace-nowrap">
                        {formatNumber(row.densityRatio, 4)}
                      </td>
                      <td className="text-foreground px-6 py-4 text-sm whitespace-nowrap">
                        {formatNumber(row.areaRatio, 3)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ToolVisual>
        </ToolWide>
      )}
    </ToolPage>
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
