"use client";

import { ListTree, Rocket, ShieldCheck, Weight } from "lucide-react";
import { useState } from "react";

import { calculatePayloadMassBudget } from "@packages/backend/tools/logic/payload-mass-budget";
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
import { PayloadMassBudgetVisualization } from "./visualization";

const defaultItems = [
  { name: "Camera payload", category: "payload" as const, dryMassKg: 45, contingencyPercent: 20 },
  { name: "Primary structure", category: "structure" as const, dryMassKg: 62, contingencyPercent: 15 },
  { name: "Power subsystem", category: "power" as const, dryMassKg: 28, contingencyPercent: 20 },
  { name: "Avionics", category: "avionics" as const, dryMassKg: 18, contingencyPercent: 25 },
  { name: "Communications", category: "communications" as const, dryMassKg: 12, contingencyPercent: 20 },
];

function calculateBudgetState(values: {
  propellantMass: string;
  systemMargin: string;
  launchCapacity: string;
  payloadMass: string;
  structureMass: string;
  powerMass: string;
  avionicsMass: string;
  commsMass: string;
}) {
  try {
    const masses = [
      values.payloadMass,
      values.structureMass,
      values.powerMass,
      values.avionicsMass,
      values.commsMass,
    ].map(Number.parseFloat);
    const items = defaultItems.map((item, index) => ({ ...item, dryMassKg: masses[index] ?? Number.NaN }));
    const parsed = {
      items,
      propellantMassKg: Number.parseFloat(values.propellantMass),
      systemMarginPercent: Number.parseFloat(values.systemMargin),
      launchVehicleCapacityKg: Number.parseFloat(values.launchCapacity),
    };
    if (
      items.some((item) => Number.isNaN(item.dryMassKg)) ||
      [parsed.propellantMassKg, parsed.systemMarginPercent, parsed.launchVehicleCapacityKg].some(Number.isNaN)
    ) {
      throw new Error("Enter valid numeric mass budget values.");
    }
    return { result: calculatePayloadMassBudget(parsed), error: null };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate payload mass budget.",
    };
  }
}

export default function PayloadMassBudgetPage() {
  const [propellantMass, setPropellantMass] = useState("35");
  const [systemMargin, setSystemMargin] = useState("10");
  const [launchCapacity, setLaunchCapacity] = useState("260");
  const [payloadMass, setPayloadMass] = useState("45");
  const [structureMass, setStructureMass] = useState("62");
  const [powerMass, setPowerMass] = useState("28");
  const [avionicsMass, setAvionicsMass] = useState("18");
  const [commsMass, setCommsMass] = useState("12");
  const { result, error } = calculateBudgetState({
    propellantMass,
    systemMargin,
    launchCapacity,
    payloadMass,
    structureMass,
    powerMass,
    avionicsMass,
    commsMass,
  });

  const fields = [
    ["payload-budget-payload", "Camera payload", "kg", payloadMass, setPayloadMass],
    ["payload-budget-structure", "Primary structure", "kg", structureMass, setStructureMass],
    ["payload-budget-power", "Power subsystem", "kg", powerMass, setPowerMass],
    ["payload-budget-avionics", "Avionics", "kg", avionicsMass, setAvionicsMass],
    ["payload-budget-comms", "Communications", "kg", commsMass, setCommsMass],
    ["payload-budget-propellant", "Propellant", "kg", propellantMass, setPropellantMass],
    ["payload-budget-margin", "System margin", "%", systemMargin, setSystemMargin],
    ["payload-budget-capacity", "Launch capacity", "kg", launchCapacity, setLaunchCapacity],
  ] as const;

  return (
    <ToolPage toolKey="payload-mass-budget">
      <ToolConsole>
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          {fields.map(([id, label, unit, value, setValue]) => (
            <ToolNumberField
              key={id}
              id={id}
              label={label}
              unit={unit}
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
          ))}
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Payload mass budget result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Mass rollup and launch fit"
              label={`${result.totalWetMassKg.toFixed(1)} kg wet mass`}
              description="The existing rollup shows how subsystem contingency, propellant, and system margin consume launch capacity."
            >
              <PayloadMassBudgetVisualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Weight}
                label="Total wet mass"
                value={`${result.totalWetMassKg.toFixed(1)} kg`}
                detail={`Dry mass ${result.dryMassKg.toFixed(1)} kg`}
              />
              <ToolMetric
                icon={Rocket}
                label="Launch margin"
                value={`${result.launchMarginKg?.toFixed(1) ?? "N/A"} kg`}
                detail={`${result.launchMarginPercent?.toFixed(1) ?? "N/A"}% capacity margin`}
              />
              <ToolMetric
                icon={ShieldCheck}
                label="Contingency"
                value={`${result.itemContingencyMassKg.toFixed(1)} kg`}
                detail={`${result.systemMarginKg.toFixed(1)} kg system margin`}
              />
              <ToolMetric
                icon={ListTree}
                label="Budget lines"
                value={`${result.itemCount} items`}
                detail={`${result.categorySummaries.length} active categories`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the mass values to restore the mass-budget visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
