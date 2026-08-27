"use client";

import { Activity, Gauge, Ruler, Scale, Thermometer, TrendingDown } from "lucide-react";
import { useState } from "react";

import {
  calculateMaxDeflectionAngle,
  calculateObliqueShock,
  type ObliqueShockResult,
} from "@packages/backend/tools/logic/oblique-shock";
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
} from "../../components/tool-page";
import Visualization from "./visualization";

type GasType = "air" | "helium" | "argon" | "co2" | "custom";
type ShockSolutionType = "weak" | "strong";

const GAS_PROPERTIES: Record<GasType, { name: string; gamma: number }> = {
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

function formatNumber(value: number | null | undefined, decimals = 3) {
  if (value === null || value === undefined || Number.isNaN(value)) return "N/A";
  if (value === 0) return "0";
  if ((Math.abs(value) < 0.0001 && value !== 0) || Math.abs(value) > 100_000) {
    return value.toExponential(decimals);
  }
  return value.toFixed(decimals);
}

function calculateShockState(values: {
  upstreamMach: string;
  deflectionAngle: string;
  gasType: GasType;
  customGamma: string;
  solutionType: ShockSolutionType;
}): { result: ObliqueShockResult | null; error: string | null } {
  const mach = Number.parseFloat(values.upstreamMach);
  const deflection = Number.parseFloat(values.deflectionAngle);
  const gamma =
    values.gasType === "custom" ? Number.parseFloat(values.customGamma) : GAS_PROPERTIES[values.gasType].gamma;
  if (!Number.isFinite(mach) || mach <= 1)
    return { result: null, error: "Upstream Mach number must be greater than 1." };
  if (!Number.isFinite(deflection) || deflection < 0) {
    return { result: null, error: "Deflection angle must be zero or positive." };
  }
  if (!Number.isFinite(gamma) || gamma <= 1) {
    return { result: null, error: "Specific heat ratio must be greater than 1." };
  }

  const { maxTheta } = calculateMaxDeflectionAngle(mach, gamma);
  if (deflection > maxTheta) {
    return {
      result: null,
      error: `No attached oblique shock exists at ${formatNumber(deflection, 2)} deg. The attached-shock limit is ${formatNumber(maxTheta, 2)} deg.`,
    };
  }

  try {
    return {
      result: calculateObliqueShock({
        upstreamMach: mach,
        deflectionAngleDeg: deflection,
        gamma,
        solution: values.solutionType,
      }),
      error: null,
    };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to solve the attached shock state.",
    };
  }
}

export default function ObliqueShockPage() {
  const [upstreamMach, setUpstreamMach] = useState("2.0");
  const [deflectionAngle, setDeflectionAngle] = useState("10");
  const [gasType, setGasType] = useState<GasType>("air");
  const [customGamma, setCustomGamma] = useState("1.4");
  const [solutionType, setSolutionType] = useState<ShockSolutionType>("weak");
  const { result, error } = calculateShockState({
    upstreamMach,
    deflectionAngle,
    gasType,
    customGamma,
    solutionType,
  });

  return (
    <ToolPage toolKey="oblique-shock">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="oblique-shock-mach"
            label="Upstream Mach number"
            value={upstreamMach}
            min="1.0001"
            step="0.01"
            onChange={(event) => setUpstreamMach(event.target.value)}
          />
          <ToolNumberField
            id="oblique-shock-deflection"
            label="Deflection angle"
            unit="deg"
            value={deflectionAngle}
            min="0"
            step="0.1"
            onChange={(event) => setDeflectionAngle(event.target.value)}
          />
          <Field>
            <FieldLabel htmlFor="oblique-shock-gas">Gas model</FieldLabel>
            <Select items={gasOptions} value={gasType} onValueChange={(value) => setGasType(value as GasType)}>
              <SelectTrigger id="oblique-shock-gas" className="w-full">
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
              id="oblique-shock-gamma"
              label="Specific heat ratio"
              value={customGamma}
              min="1.001"
              step="0.001"
              onChange={(event) => setCustomGamma(event.target.value)}
            />
          )}
          <Field>
            <FieldLabel id="oblique-shock-branch">Shock branch</FieldLabel>
            <ToggleGroup
              aria-labelledby="oblique-shock-branch"
              className="grid w-full grid-cols-2"
              spacing={0}
              variant="outline"
              value={[solutionType]}
              onValueChange={(values) => values[0] && setSolutionType(values[0] as ShockSolutionType)}
            >
              <ToggleGroupItem value="weak">Weak</ToggleGroupItem>
              <ToggleGroupItem value="strong">Strong</ToggleGroupItem>
            </ToggleGroup>
            <FieldDescription>
              Weak is the usual external-flow branch; strong produces a larger pressure rise.
            </FieldDescription>
          </Field>
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Oblique shock result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Wedge and attached shock"
              label={`${solutionType === "weak" ? "Weak" : "Strong"} branch, beta ${formatNumber(result.waveAngle, 2)} deg`}
              description="The existing wedge view shows flow deflection, Mach angle, and the selected attached shock branch."
            >
              <Visualization result={result} solution={solutionType} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Downstream Mach number"
                value={formatNumber(result.downstreamMach, 3)}
                detail={result.downstreamMach < 1 ? "Subsonic downstream" : "Supersonic downstream"}
              />
              <ToolMetric
                icon={Activity}
                label="Pressure ratio"
                value={formatNumber(result.pressureRatio, 4)}
                detail="p2/p1 static pressure rise"
              />
              <ToolMetric
                icon={Thermometer}
                label="Temperature ratio"
                value={formatNumber(result.temperatureRatio, 4)}
                detail="T2/T1 static temperature rise"
              />
              <ToolMetric
                icon={Scale}
                label="Density ratio"
                value={formatNumber(result.densityRatio, 4)}
                detail="rho2/rho1 flow compression"
              />
              <ToolMetric
                icon={TrendingDown}
                label="Total pressure ratio"
                value={formatNumber(result.stagnationPressureRatio, 5)}
                detail="p02/p01 irreversible loss"
              />
              <ToolMetric
                icon={Ruler}
                label="Maximum deflection"
                value={`${formatNumber(result.maxDeflectionAngle, 2)} deg`}
                detail="Attached-shock limit"
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Use a supersonic Mach number and a deflection below the attached-shock limit.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
