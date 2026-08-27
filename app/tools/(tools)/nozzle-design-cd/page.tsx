"use client";

import { Gauge, MoveRight, Rocket, Thermometer } from "lucide-react";
import { useState } from "react";

import { calculateIdealCdNozzle } from "@packages/backend/tools/logic/nozzle-design-cd";
import { FieldGroup } from "@packages/ui/components/ui/field";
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
import NozzleVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculateNozzleState(values: {
  chamberPressurePa: string;
  chamberTemperatureK: string;
  throatAreaM2: string;
  exitMach: string;
  ambientPressurePa: string;
  gamma: string;
  gasConstantJKgK: string;
}) {
  try {
    const parsed = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, Number.parseFloat(value)]),
    ) as Record<keyof typeof values, number>;
    if (Object.values(parsed).some(Number.isNaN)) throw new Error("Enter valid numeric nozzle inputs.");
    return { result: calculateIdealCdNozzle(parsed), error: null };
  } catch (error) {
    return { result: null, error: error instanceof Error ? error.message : "Unable to size nozzle." };
  }
}

export default function NozzleDesignCdPage() {
  const [chamberPressurePa, setChamberPressurePa] = useState("3500000");
  const [chamberTemperatureK, setChamberTemperatureK] = useState("3400");
  const [throatAreaM2, setThroatAreaM2] = useState("0.01");
  const [exitMach, setExitMach] = useState("3");
  const [ambientPressurePa, setAmbientPressurePa] = useState("101325");
  const [gamma, setGamma] = useState("1.22");
  const [gasConstantJKgK, setGasConstantJKgK] = useState("355");
  const { result, error } = calculateNozzleState({
    chamberPressurePa,
    chamberTemperatureK,
    throatAreaM2,
    exitMach,
    ambientPressurePa,
    gamma,
    gasConstantJKgK,
  });

  return (
    <ToolPage toolKey="nozzle-design-cd">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="nozzle-chamber-pressure"
            label="Chamber pressure"
            unit="Pa"
            value={chamberPressurePa}
            onChange={(event) => setChamberPressurePa(event.target.value)}
          />
          <ToolNumberField
            id="nozzle-chamber-temperature"
            label="Chamber temperature"
            unit="K"
            value={chamberTemperatureK}
            onChange={(event) => setChamberTemperatureK(event.target.value)}
          />
          <ToolNumberField
            id="nozzle-throat-area"
            label="Throat area"
            unit="m²"
            value={throatAreaM2}
            onChange={(event) => setThroatAreaM2(event.target.value)}
          />
          <ToolNumberField
            id="nozzle-exit-mach"
            label="Exit Mach number"
            value={exitMach}
            onChange={(event) => setExitMach(event.target.value)}
          />
          <ToolNumberField
            id="nozzle-ambient-pressure"
            label="Ambient pressure"
            unit="Pa"
            value={ambientPressurePa}
            onChange={(event) => setAmbientPressurePa(event.target.value)}
          />
          <ToolNumberField
            id="nozzle-gamma"
            label="Specific heat ratio"
            value={gamma}
            onChange={(event) => setGamma(event.target.value)}
          />
          <ToolNumberField
            id="nozzle-gas-constant"
            label="Gas constant"
            unit="J/kg/K"
            value={gasConstantJKgK}
            onChange={(event) => setGasConstantJKgK(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Nozzle result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Converging-diverging nozzle"
              label={`${format(result.totalThrustN / 1000, 2)} kN`}
              description="The existing nozzle view shows the choked throat, expansion to the exit, and pressure matching to ambient."
            >
              <NozzleVisualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Rocket}
                label="Total thrust"
                value={`${format(result.totalThrustN / 1000, 2)} kN`}
                detail={`Specific impulse ${format(result.specificImpulseS, 1)} s`}
              />
              <ToolMetric
                icon={MoveRight}
                label="Mass flow"
                value={`${format(result.massFlowKgS, 2)} kg/s`}
                detail={`Exit velocity ${format(result.exitVelocityMps, 0)} m/s`}
              />
              <ToolMetric
                icon={Gauge}
                label="Area ratio"
                value={format(result.exitAreaRatio, 3)}
                detail={`Exit area ${format(result.exitAreaM2, 4)} m²`}
              />
              <ToolMetric
                icon={Thermometer}
                label="Exit state"
                value={`${format(result.exitPressurePa / 1000, 1)} kPa`}
                detail={`${format(result.exitTemperatureK, 1)} K, ${result.expansionState}`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the nozzle visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
