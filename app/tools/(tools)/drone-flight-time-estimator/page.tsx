"use client";

import { BatteryCharging, BatteryMedium, Timer } from "lucide-react";
import { useState } from "react";

import { estimateDroneFlightTime } from "@packages/backend/tools/logic/drone-flight-time-estimator";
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
import Visualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
function calculateFlightTimeState(values: {
  batteryCapacityAh: string;
  nominalVoltageV: string;
  averagePowerW: string;
  reservePercent: string;
}) {
  try {
    const parsed = {
      batteryCapacityAh: Number.parseFloat(values.batteryCapacityAh),
      nominalVoltageV: Number.parseFloat(values.nominalVoltageV),
      averagePowerW: Number.parseFloat(values.averagePowerW),
      reservePercent: Number.parseFloat(values.reservePercent),
    };
    if (Object.values(parsed).some(Number.isNaN)) throw new Error("Enter valid battery, power, and reserve values.");
    return { result: estimateDroneFlightTime(parsed), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to estimate drone flight time.",
    };
  }
}

export default function DroneFlightTimeEstimatorPage() {
  const [batteryCapacityAh, setBatteryCapacityAh] = useState("5");
  const [nominalVoltageV, setNominalVoltageV] = useState("22.2");
  const [averagePowerW, setAveragePowerW] = useState("450");
  const [reservePercent, setReservePercent] = useState("20");
  const { result, error } = calculateFlightTimeState({
    batteryCapacityAh,
    nominalVoltageV,
    averagePowerW,
    reservePercent,
  });

  return (
    <ToolPage toolKey="drone-flight-time-estimator">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="capacity"
            label="Battery capacity"
            unit="Ah"
            min="0.001"
            step="0.1"
            value={batteryCapacityAh}
            onChange={(event) => setBatteryCapacityAh(event.target.value)}
          />
          <ToolNumberField
            id="voltage"
            label="Nominal voltage"
            unit="V"
            min="0.001"
            step="0.1"
            value={nominalVoltageV}
            onChange={(event) => setNominalVoltageV(event.target.value)}
          />
          <ToolNumberField
            id="power"
            label="Average power"
            unit="W"
            min="0.001"
            step="10"
            value={averagePowerW}
            onChange={(event) => setAveragePowerW(event.target.value)}
          />
          <ToolNumberField
            id="reserve"
            label="Reserve"
            unit="%"
            min="0"
            max="89"
            step="1"
            value={reservePercent}
            onChange={(event) => setReservePercent(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Flight time"
                value={`${format(result.estimatedFlightTimeMinutes, 2)} min`}
                detail={`${format(result.estimatedFlightTimeSeconds, 0)} seconds`}
                icon={Timer}
              />
              <ToolMetric
                label="Usable energy"
                value={`${format(result.usableEnergyWh, 1)} Wh`}
                detail="after reserve"
                icon={BatteryCharging}
              />
              <ToolMetric
                label="Total energy"
                value={`${format(result.totalEnergyWh, 1)} Wh`}
                detail="capacity times nominal voltage"
                icon={BatteryMedium}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>
      <ToolOutput aria-label="drone-flight-time-estimator result">
        {result ? (
          <ToolVisual
            title="Battery energy and endurance"
            label={`${format(result.reservePercent, 0)}% reserve`}
            description="Usable battery energy divided by average electrical power sets the estimated flight time."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the endurance estimate.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
