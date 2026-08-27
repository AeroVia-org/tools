"use client";

import { Gauge, Orbit } from "lucide-react";

import { calculateVisVivaVelocity } from "@packages/backend/tools/logic/vis-viva-equation";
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
import VisVivaVisualization from "./visualization";

const format = (value: number, digits = 4) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "radiusKm", label: "Orbit radius", unit: "km", defaultValue: "7000" },
  { key: "semiMajorAxisKm", label: "Semi-major axis", unit: "km", defaultValue: "10000" },
  { key: "gravitationalParameterKm3S2", label: "Gravitational parameter", unit: "km3/s2", defaultValue: "398600.4418" },
];

export default function VisVivaCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateVisVivaVelocity({
        radiusKm: values.radiusKm,
        semiMajorAxisKm: values.semiMajorAxisKm,
        gravitationalParameterKm3S2: values.gravitationalParameterKm3S2,
      }),
  });

  return (
    <ToolPage toolKey="vis-viva-equation">
      <ToolConsole>
        <NumericToolFields toolKey="vis-viva-equation" fields={fields} />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Orbital velocity"
                value={`${format(result.orbitalVelocityKms, 5)} km/s`}
                detail={`${format(result.orbitalVelocityMs, 2)} m/s`}
                icon={Gauge}
              />
              <ToolMetric
                label="Specific energy"
                value={`${format(result.specificOrbitalEnergyKm2S2, 5)} km²/s²`}
                detail="elliptic orbit"
                icon={Orbit}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="vis-viva-equation result">
        {result ? (
          <ToolVisual
            title="Vis-viva orbit state"
            label={`${format(result.orbitalVelocityKms, 3)} km/s`}
            description="Local orbital speed follows from the current radius and the orbit semi-major axis."
          >
            <VisVivaVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the orbital state.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
