"use client";

import type {
  RangeEnduranceResult,
  RequiredFuelFractionResult,
} from "@packages/backend/tools/logic/range-endurance-analysis";

interface RangeEnduranceVisualizationProps {
  result: RangeEnduranceResult;
  rangeFuel: RequiredFuelFractionResult | null;
  enduranceFuel: RequiredFuelFractionResult | null;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatPercent(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}

function FuelRow({
  label,
  fraction,
  availableFraction,
  accentClassName,
}: {
  label: string;
  fraction: number;
  availableFraction: number;
  accentClassName: string;
}) {
  const percent = clamp(fraction * 100, 0, 100);
  const status = availableFraction >= fraction ? "Covered" : "Short";

  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-foreground font-medium">{label}</span>
        <span className="text-muted-foreground">
          {formatPercent(fraction)} · {status}
        </span>
      </div>
      <div className="bg-muted relative h-3 overflow-hidden rounded-full">
        <div className={`${accentClassName} h-full rounded-full`} style={{ width: `${percent}%` }} />
        <div
          className="bg-foreground absolute top-0 h-full w-0.5"
          style={{ left: `${clamp(availableFraction * 100, 0, 100)}%` }}
        />
      </div>
    </div>
  );
}

export function RangeEnduranceVisualization({ result, rangeFuel, enduranceFuel }: RangeEnduranceVisualizationProps) {
  const fuelPercent = clamp(result.fuelFraction * 100, 0, 100);
  const finalPercent = 100 - fuelPercent;
  const logWeightRatio = Math.log(result.weightRatio);

  return (
    <div className="min-w-0 space-y-5">
      <div>
        <div className="flex justify-end">
          <div className="text-muted-foreground shrink-0 text-right text-xs">
            <div>available</div>
            <div className="text-foreground font-medium">{formatPercent(result.fuelFraction)}</div>
          </div>
        </div>

        <div className="mt-4 grid gap-3">
          <FuelRow
            label="Available fuel"
            fraction={result.fuelFraction}
            availableFraction={result.fuelFraction}
            accentClassName="bg-foreground"
          />
          {rangeFuel && (
            <FuelRow
              label="Target range"
              fraction={rangeFuel.requiredFuelFraction}
              availableFraction={result.fuelFraction}
              accentClassName="bg-primary"
            />
          )}
          {enduranceFuel && (
            <FuelRow
              label="Target endurance"
              fraction={enduranceFuel.requiredFuelFraction}
              availableFraction={result.fuelFraction}
              accentClassName="bg-secondary"
            />
          )}
        </div>
        <div className="text-muted-foreground mt-2 flex justify-between gap-4 text-xs">
          <span>initial weight</span>
          <span>final weight {finalPercent.toFixed(1)}%</span>
        </div>
      </div>

      <div className="grid gap-4 text-sm sm:grid-cols-3">
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">Log weight term</p>
          <p className="text-foreground mt-1 font-semibold">ln({result.weightRatio.toFixed(3)})</p>
          <p className="text-muted-foreground mt-1">{logWeightRatio.toFixed(3)}</p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">Range factor</p>
          <p className="text-foreground mt-1 font-semibold">
            {result.rangeFactorKm.toLocaleString(undefined, { maximumFractionDigits: 0 })} km
          </p>
          <p className="text-muted-foreground mt-1">per log weight ratio</p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">Endurance factor</p>
          <p className="text-foreground mt-1 font-semibold">{result.enduranceFactorHours.toFixed(2)} hr</p>
          <p className="text-muted-foreground mt-1">per log weight ratio</p>
        </div>
      </div>
    </div>
  );
}
