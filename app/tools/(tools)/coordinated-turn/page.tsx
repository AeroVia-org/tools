"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { Activity, Gauge, RotateCcw } from "lucide-react";

import { calculateCoordinatedTurn } from "@packages/backend/tools/logic/coordinated-turn";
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
import Visualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "trueAirspeedKt", label: "True airspeed", unit: "kt", defaultValue: "120" },
  { key: "bankAngleDeg", label: "Bank angle", unit: "deg", defaultValue: "30" },
];

export default function CoordinatedTurnCalculatorPage() {
  const units = useToolUnits();
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) => calculateCoordinatedTurn(values.trueAirspeedKt, values.bankAngleDeg),
  });

  return (
    <ToolPage toolKey="coordinated-turn">
      <ToolConsole>
        <NumericToolFields toolKey="coordinated-turn" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Turn radius"
                value={`${units.format(result.turnRadiusFt, "ft", 0)}`}
                detail={units.format(result.turnRadiusM, "m", 0, units.unitSystem === "imperial" ? "m" : "ft")}
                icon={RotateCcw}
              />
              <ToolMetric
                label="Turn rate"
                value={`${format(result.turnRateDegPerSecond)} deg/s`}
                detail={`${format(result.turnRateRadPerSecond, 4)} rad/s`}
                icon={Gauge}
              />
              <ToolMetric
                label="Load factor"
                value={`${format(result.loadFactor, 3)} g`}
                detail={`stall speed × ${format(result.stallSpeedMultiplier, 3)}`}
                icon={Activity}
              />
            </ToolMetrics>
            <div className="border-border/70 mt-6 grid gap-3 border-t pt-5 text-sm">
              <DetailRow label="True airspeed" value={units.format(result.trueAirspeedKt, "kt", 1)} />
              <DetailRow label="Standard-rate bank" value={`${format(result.standardRateBankAngleDeg, 1)} deg`} />
              <DetailRow label="360 deg turn" value={`${format(result.timeFor360Seconds, 1)} s`} />
            </div>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="coordinated-turn result">
        {result ? (
          <ToolVisual
            title="Banked lift"
            label={`${format(result.bankAngleDeg, 1)} deg bank`}
            description="Tilting lift creates the inward force that bends the flight path."
          >
            <Visualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the turn geometry.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border/70 flex min-w-0 items-center justify-between gap-4 border-b pb-2 last:border-0">
      <span className="text-muted-foreground min-w-0">{label}</span>
      <span className="text-foreground min-w-0 text-right font-mono font-semibold break-words tabular-nums">
        {value}
      </span>
    </div>
  );
}
