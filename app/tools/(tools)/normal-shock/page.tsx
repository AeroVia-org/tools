"use client";

import { Activity, Gauge, MoveRight, Scale, TableProperties, Thermometer, TrendingDown } from "lucide-react";
import { useState } from "react";

import {
  calculateFromPitotRatio,
  calculateNormalShock,
  generateShockTable,
  type NormalShockResult,
} from "@packages/backend/tools/logic/normal-shock";
import { Button } from "@packages/ui/components/ui/button";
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
  ToolVisual,
  ToolWide,
} from "../../components/tool-page";
import Details from "./details";
import Visualization from "./visualization";

type CalculationMode = "mach" | "pitot";
type GasType = "air" | "helium" | "argon" | "co2" | "custom";
type HoverPosition = "upstream" | "downstream" | "shock" | null;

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

function formatNumber(value: number, decimals = 4) {
  if (value === 0) return "0";
  if (Math.abs(value) < 0.001) return value.toExponential(decimals);
  return value.toFixed(decimals);
}

function calculateShockState(values: {
  calculationMode: CalculationMode;
  mach1: string;
  pitotRatio: string;
  gasType: GasType;
  customGamma: string;
}): { results: NormalShockResult | null; error: string | null } {
  try {
    const gamma =
      values.gasType === "custom" ? Number.parseFloat(values.customGamma) : GAS_PROPERTIES[values.gasType].gamma;
    if (Number.isNaN(gamma) || gamma <= 1) throw new Error("Specific heat ratio must be greater than 1.");

    if (values.calculationMode === "mach") {
      const mach = Number.parseFloat(values.mach1);
      if (Number.isNaN(mach)) throw new Error("Please enter a valid Mach number.");
      if (mach <= 1) throw new Error("Mach number must be greater than 1 for a normal shock.");
      return { results: calculateNormalShock(mach, gamma), error: null };
    }

    const ratio = Number.parseFloat(values.pitotRatio);
    if (Number.isNaN(ratio)) throw new Error("Please enter a valid pitot pressure ratio.");
    if (ratio <= 1) throw new Error("Pitot pressure ratio must be greater than 1.");
    return { results: calculateFromPitotRatio(ratio, gamma), error: null };
  } catch (error) {
    return {
      results: null,
      error: error instanceof Error ? error.message : "Invalid input. Ensure the upstream Mach number is above 1.",
    };
  }
}

function buildShockTable(visible: boolean, gamma: number) {
  if (!visible || !Number.isFinite(gamma) || gamma <= 1) return [];
  try {
    return generateShockTable(1.1, 10, 20, gamma);
  } catch {
    return [];
  }
}

export default function NormalShockPage() {
  const [calculationMode, setCalculationMode] = useState<CalculationMode>("mach");
  const [mach1, setMach1] = useState("2.0");
  const [pitotRatio, setPitotRatio] = useState("7.0");
  const [gasType, setGasType] = useState<GasType>("air");
  const [customGamma, setCustomGamma] = useState("1.4");
  const [showTable, setShowTable] = useState(false);
  const [hoverPosition, setHoverPosition] = useState<HoverPosition>(null);
  const { results, error } = calculateShockState({ calculationMode, mach1, pitotRatio, gasType, customGamma });
  const selectedGamma = gasType === "custom" ? Number.parseFloat(customGamma) : GAS_PROPERTIES[gasType].gamma;
  const tableData = buildShockTable(showTable, selectedGamma);

  return (
    <ToolPage toolKey="normal-shock">
      <ToolConsole>
        <FieldGroup>
          <Field>
            <FieldLabel id="normal-shock-mode">Known property</FieldLabel>
            <ToggleGroup
              aria-labelledby="normal-shock-mode"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[calculationMode]}
              onValueChange={(values) => values[0] && setCalculationMode(values[0] as CalculationMode)}
            >
              <ToggleGroupItem value="mach">Mach number</ToggleGroupItem>
              <ToggleGroupItem value="pitot">Pitot pressure</ToggleGroupItem>
            </ToggleGroup>
          </Field>

          <Field>
            <FieldLabel htmlFor="normal-shock-gas">Gas model</FieldLabel>
            <Select items={gasOptions} value={gasType} onValueChange={(value) => setGasType(value as GasType)}>
              <SelectTrigger id="normal-shock-gas" className="w-full">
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
              id="normal-shock-gamma"
              label="Specific heat ratio"
              value={customGamma}
              min="1.001"
              step="0.001"
              onChange={(event) => setCustomGamma(event.target.value)}
            />
          )}

          {calculationMode === "mach" ? (
            <ToolNumberField
              id="normal-shock-mach"
              label="Upstream Mach number"
              value={mach1}
              min="1.001"
              step="0.01"
              onChange={(event) => setMach1(event.target.value)}
            />
          ) : (
            <ToolNumberField
              id="normal-shock-pitot-ratio"
              label="Pitot-to-static pressure ratio"
              unit="p02/p1"
              value={pitotRatio}
              min="1.001"
              step="0.1"
              onChange={(event) => setPitotRatio(event.target.value)}
            />
          )}
        </FieldGroup>
        <ToolError message={error} />
        <Button className="mt-5" type="button" variant="outline" onClick={() => setShowTable((visible) => !visible)}>
          <TableProperties />
          {showTable ? "Hide Mach table" : "Show Mach table"}
        </Button>
      </ToolConsole>

      <ToolOutput aria-label="Normal shock result">
        {results ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Normal shock states"
              label={`M1 ${formatNumber(results.mach1, 3)} to M2 ${formatNumber(results.mach2, 3)}`}
              description="The existing interactive shock view compares upstream, shock, and downstream states."
            >
              <div className="grid min-w-0 gap-4">
                <Visualization results={results} onHoverPosition={setHoverPosition} />
                <Details results={results} hoverPosition={hoverPosition} />
              </div>
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Upstream Mach number"
                value={formatNumber(results.mach1, 3)}
                detail="State 1"
              />
              <ToolMetric
                icon={MoveRight}
                label="Downstream Mach number"
                value={formatNumber(results.mach2, 3)}
                detail="State 2"
              />
              <ToolMetric
                icon={Activity}
                label="Pressure ratio"
                value={formatNumber(results.pressureRatio, 3)}
                detail="p2/p1"
              />
              <ToolMetric
                icon={Thermometer}
                label="Temperature ratio"
                value={formatNumber(results.temperatureRatio, 3)}
                detail="T2/T1"
              />
              <ToolMetric
                icon={Scale}
                label="Density ratio"
                value={formatNumber(results.densityRatio, 3)}
                detail="rho2/rho1"
              />
              <ToolMetric
                icon={TrendingDown}
                label="Total pressure loss"
                value={`${formatNumber((1 - results.totalPressureRatio) * 100, 2)}%`}
                detail={`Entropy change ${formatNumber(results.entropy, 4)} delta-s/R`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the normal-shock visualization.</ToolEmpty>
        )}
      </ToolOutput>

      {showTable && tableData.length > 0 && (
        <ToolWide aria-label="Normal shock properties table">
          <ToolVisual
            title="Normal shock properties"
            label={`${GAS_PROPERTIES[gasType].name}, gamma ${formatNumber(selectedGamma, 3)}`}
            description="Reference states from upstream Mach 1.1 through Mach 10 for the selected gas model."
          >
            <div className="border-border max-w-full overflow-x-auto rounded-lg border">
              <table className="divide-border min-w-full divide-y">
                <thead className="bg-muted">
                  <tr>
                    {["M1", "M2", "p2/p1", "T2/T1", "rho2/rho1", "p02/p01"].map((heading) => (
                      <th
                        key={heading}
                        className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-border divide-y">
                  {tableData.map((row) => (
                    <tr key={row.mach1}>
                      <td className="px-4 py-3 text-sm whitespace-nowrap">{formatNumber(row.mach1, 2)}</td>
                      <td className="px-4 py-3 text-sm whitespace-nowrap">{formatNumber(row.mach2, 3)}</td>
                      <td className="px-4 py-3 text-sm whitespace-nowrap">{formatNumber(row.pressureRatio, 3)}</td>
                      <td className="px-4 py-3 text-sm whitespace-nowrap">{formatNumber(row.temperatureRatio, 3)}</td>
                      <td className="px-4 py-3 text-sm whitespace-nowrap">{formatNumber(row.densityRatio, 3)}</td>
                      <td className="px-4 py-3 text-sm whitespace-nowrap">{formatNumber(row.totalPressureRatio, 4)}</td>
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
