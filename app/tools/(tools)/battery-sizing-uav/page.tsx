"use client";

import { BatteryCharging, BatteryMedium, Gauge, Zap } from "lucide-react";
import { useState } from "react";

import { sizeUavBattery } from "@packages/backend/tools/logic/battery-sizing-uav";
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

function calculateBatterySizing(values: {
  averagePowerW: string;
  targetFlightTimeMinutes: string;
  nominalVoltageV: string;
  reservePercent: string;
  continuousCRating: string;
}) {
  try {
    const parsed = {
      averagePowerW: Number.parseFloat(values.averagePowerW),
      targetFlightTimeMinutes: Number.parseFloat(values.targetFlightTimeMinutes),
      nominalVoltageV: Number.parseFloat(values.nominalVoltageV),
      reservePercent: Number.parseFloat(values.reservePercent),
      continuousCRating: Number.parseFloat(values.continuousCRating),
    };

    if (Object.values(parsed).some(Number.isNaN)) {
      throw new Error("Enter valid mission power, time, voltage, reserve, and C-rating values.");
    }

    return { result: sizeUavBattery(parsed), error: null };
  } catch (caughtError) {
    return {
      result: null,
      error: caughtError instanceof Error ? caughtError.message : "Unable to size UAV battery.",
    };
  }
}

export default function BatterySizingUavPage() {
  const [averagePowerW, setAveragePowerW] = useState("450");
  const [targetFlightTimeMinutes, setTargetFlightTimeMinutes] = useState("15");
  const [nominalVoltageV, setNominalVoltageV] = useState("22.2");
  const [reservePercent, setReservePercent] = useState("20");
  const [continuousCRating, setContinuousCRating] = useState("10");

  const { result, error } = calculateBatterySizing({
    averagePowerW,
    targetFlightTimeMinutes,
    nominalVoltageV,
    reservePercent,
    continuousCRating,
  });

  return (
    <ToolPage toolKey="battery-sizing-uav">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="power"
            label="Average power"
            unit="W"
            min="0"
            step="0.1"
            value={averagePowerW}
            onChange={(event) => setAveragePowerW(event.target.value)}
          />
          <ToolNumberField
            id="time"
            label="Target flight time"
            unit="min"
            min="0"
            step="0.1"
            value={targetFlightTimeMinutes}
            onChange={(event) => setTargetFlightTimeMinutes(event.target.value)}
          />
          <ToolNumberField
            id="voltage"
            label="Nominal voltage"
            unit="V"
            min="0"
            step="0.1"
            value={nominalVoltageV}
            onChange={(event) => setNominalVoltageV(event.target.value)}
          />
          <ToolNumberField
            id="reserve"
            label="Reserve"
            unit="%"
            min="0"
            step="0.1"
            value={reservePercent}
            onChange={(event) => setReservePercent(event.target.value)}
          />
          <ToolNumberField
            id="c-rating"
            label="Continuous C-rating"
            unit="C"
            min="0"
            step="0.1"
            value={continuousCRating}
            onChange={(event) => setContinuousCRating(event.target.value)}
          />
        </FieldGroup>

        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Required capacity"
                value={`${format(result.requiredCapacityAh, 2)} Ah`}
                detail={`${format(result.requiredCapacityMah, 0)} mAh`}
                icon={BatteryCharging}
              />
              <ToolMetric
                label="Pack energy"
                value={`${format(result.requiredPackEnergyWh, 1)} Wh`}
                detail={`${format(result.usableEnergyWh, 1)} Wh usable`}
                icon={BatteryMedium}
              />
              <ToolMetric
                label="Average current"
                value={`${format(result.averageCurrentA, 2)} A`}
                detail="at nominal voltage"
                icon={Zap}
              />
              <ToolMetric
                label="C-rating headroom"
                value={format(result.cRatingMargin, 2)}
                detail={result.cRatingAdequate ? "continuous current adequate" : "continuous current undersized"}
                icon={Gauge}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="battery-sizing-uav result">
        {result ? (
          <ToolVisual
            title="Battery energy allocation"
            label={`${format(result.reservePercent, 0)}% reserve`}
            description="Required pack energy is divided between usable mission energy and the protected reserve."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the battery energy allocation.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
