"use client";

import { BatteryMedium, Bolt, PlugZap, SolarPanel } from "lucide-react";
import { useState } from "react";

import { calculatePowerEnergyBudget } from "@packages/backend/tools/logic/power-energy-budget";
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
import PowerEnergyBudgetVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

function calculatePowerState(values: Record<string, string>) {
  try {
    const parsed = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, Number.parseFloat(value)]),
    ) as {
      orbitPeriodMinutes: number;
      sunlightMinutes: number;
      eclipseMinutes: number;
      averageLoadW: number;
      peakLoadW: number;
      distributionEfficiencyPercent: number;
      batteryRoundTripEfficiencyPercent: number;
      batteryDepthOfDischargePercent: number;
      arrayDegradationPercent: number;
      powerMarginPercent: number;
    };
    if (Object.values(parsed).some(Number.isNaN)) throw new Error("Enter valid numeric power budget inputs.");
    return { result: calculatePowerEnergyBudget(parsed), error: null };
  } catch (error) {
    return { result: null, error: error instanceof Error ? error.message : "Unable to size power budget." };
  }
}

export default function PowerEnergyBudgetPage() {
  const [orbitPeriodMinutes, setOrbitPeriodMinutes] = useState("95");
  const [sunlightMinutes, setSunlightMinutes] = useState("60");
  const [eclipseMinutes, setEclipseMinutes] = useState("35");
  const [averageLoadW, setAverageLoadW] = useState("120");
  const [peakLoadW, setPeakLoadW] = useState("180");
  const [distributionEfficiencyPercent, setDistributionEfficiencyPercent] = useState("90");
  const [batteryRoundTripEfficiencyPercent, setBatteryRoundTripEfficiencyPercent] = useState("90");
  const [batteryDepthOfDischargePercent, setBatteryDepthOfDischargePercent] = useState("60");
  const [arrayDegradationPercent, setArrayDegradationPercent] = useState("15");
  const [powerMarginPercent, setPowerMarginPercent] = useState("20");
  const { result, error } = calculatePowerState({
    orbitPeriodMinutes,
    sunlightMinutes,
    eclipseMinutes,
    averageLoadW,
    peakLoadW,
    distributionEfficiencyPercent,
    batteryRoundTripEfficiencyPercent,
    batteryDepthOfDischargePercent,
    arrayDegradationPercent,
    powerMarginPercent,
  });
  const fields = [
    ["power-period", "Orbit period", "min", orbitPeriodMinutes, setOrbitPeriodMinutes],
    ["power-sunlight", "Sunlight duration", "min", sunlightMinutes, setSunlightMinutes],
    ["power-eclipse", "Eclipse duration", "min", eclipseMinutes, setEclipseMinutes],
    ["power-average-load", "Average load", "W", averageLoadW, setAverageLoadW],
    ["power-peak-load", "Peak load", "W", peakLoadW, setPeakLoadW],
    [
      "power-distribution-efficiency",
      "Distribution efficiency",
      "%",
      distributionEfficiencyPercent,
      setDistributionEfficiencyPercent,
    ],
    [
      "power-battery-efficiency",
      "Battery round-trip efficiency",
      "%",
      batteryRoundTripEfficiencyPercent,
      setBatteryRoundTripEfficiencyPercent,
    ],
    [
      "power-depth-of-discharge",
      "Battery depth of discharge",
      "%",
      batteryDepthOfDischargePercent,
      setBatteryDepthOfDischargePercent,
    ],
    ["power-array-degradation", "Array degradation", "%", arrayDegradationPercent, setArrayDegradationPercent],
    ["power-margin", "Power margin", "%", powerMarginPercent, setPowerMarginPercent],
  ] as const;

  return (
    <ToolPage toolKey="power-energy-budget">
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

      <ToolOutput aria-label="Power budget result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Orbital power balance"
              label={`${format(result.requiredArrayPowerBolW, 1)} W array`}
              description="The existing energy view tracks sunlight generation, eclipse load, storage, and explicit margins over one orbit."
            >
              <PowerEnergyBudgetVisualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={SolarPanel}
                label="Required array power"
                value={`${format(result.requiredArrayPowerBolW, 1)} W`}
                detail={`${format(result.requiredArrayPowerEolW, 1)} W after degradation`}
              />
              <ToolMetric
                icon={BatteryMedium}
                label="Battery capacity"
                value={`${format(result.requiredBatteryCapacityWh, 1)} Wh`}
                detail={`${format(result.batteryCapacityAtBusWh, 1)} Wh bus energy`}
              />
              <ToolMetric
                icon={PlugZap}
                label="Orbit energy"
                value={`${format(result.loadEnergyPerOrbitWh, 1)} Wh`}
                detail={`${format(result.eclipseLoadEnergyWh, 1)} Wh during eclipse`}
              />
              <ToolMetric
                icon={Bolt}
                label="Peak ratio"
                value={result.peakToArrayPowerRatio === null ? "N/A" : format(result.peakToArrayPowerRatio, 2)}
                detail="Peak load divided by EOL array power"
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the orbital power visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
