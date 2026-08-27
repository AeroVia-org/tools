"use client";

import { Gauge, Orbit, Rocket } from "lucide-react";

import { calculateC3EnergyCalculator } from "@packages/backend/tools/logic/c3-energy";
import { Separator } from "@packages/ui/components/ui/separator";
import { NumericToolFields, useNumericToolForm } from "../../components/numeric-tool-form";
import {
  ToolConsole,
  ToolEmpty,
  ToolError,
  ToolMetric,
  ToolMetrics,
  ToolOutput,
  ToolPage,
  ToolVisual,
} from "../../components/tool-page";
import C3EnergyCalculatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "characteristicEnergyKm2S2", label: "Characteristic energy C3", unit: "km2/s2", defaultValue: "12" },
  { key: "parkingOrbitRadiusKm", label: "Parking orbit radius", unit: "km", defaultValue: "6678.137" },
  {
    key: "gravitationalParameterKm3S2",
    label: "Gravitational parameter",
    unit: "km3/s2",
    defaultValue: "398600.4418",
  },
];

export default function C3EnergyCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateC3EnergyCalculator({
        characteristicEnergyKm2S2: values.characteristicEnergyKm2S2,
        parkingOrbitRadiusKm: values.parkingOrbitRadiusKm,
        gravitationalParameterKm3S2: values.gravitationalParameterKm3S2,
      }),
  });

  return (
    <ToolPage toolKey="c3-energy">
      <ToolConsole>
        <NumericToolFields toolKey="c3-energy" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Departure delta-v"
                value={`${format(result.departureDeltaVms)} m/s`}
                detail={`${format(result.c3EnergyDeltaVms, 0)} m/s above parabolic escape`}
                icon={Rocket}
              />
              <ToolMetric
                label="Hyperbolic excess"
                value={`${format(result.hyperbolicExcessSpeedKms)} km/s`}
                detail="speed at infinity"
                icon={Gauge}
              />
              <ToolMetric
                label="Perigee speed"
                value={`${format(result.perigeeSpeedKms)} km/s`}
                detail="post-burn speed"
                icon={Orbit}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="c3-energy result">
        {result ? (
          <ToolVisual
            title="C3 injection geometry"
            label={`C3 ${format(result.characteristicEnergyKm2S2)} km²/s²`}
            description="A parking-orbit burn raises perigee speed above local escape speed, leaving hyperbolic excess velocity."
          >
            <C3EnergyCalculatorVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the departure geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
