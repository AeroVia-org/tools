"use client";

import { Activity, Gauge, TrendingDown } from "lucide-react";

import { calculateFiniteWingLiftSlope } from "@packages/backend/tools/logic/finite-wing-lift-slope";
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
import FiniteWingLiftSlopeVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "airfoilLiftSlopePerRad", label: "Airfoil slope", unit: "1/rad", defaultValue: "6.2831853" },
  { key: "aspectRatio", label: "Aspect ratio", unit: "AR", defaultValue: "8" },
  { key: "spanEfficiency", label: "Span efficiency", unit: "e", defaultValue: "0.8" },
];

export default function FiniteWingLiftSlopePage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateFiniteWingLiftSlope({
        airfoilLiftSlopePerRad: values.airfoilLiftSlopePerRad,
        aspectRatio: values.aspectRatio,
        spanEfficiency: values.spanEfficiency,
      }),
  });
  const reductionPercent = result ? (1 - result.liftSlopePerRad / result.airfoilLiftSlopePerRad) * 100 : null;

  return (
    <ToolPage toolKey="finite-wing-lift-slope">
      <ToolConsole>
        <NumericToolFields toolKey="finite-wing-lift-slope" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && reductionPercent !== null && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Finite-wing slope"
                value={`${format(result.liftSlopePerRad, 2)} 1/rad`}
                detail={`${format(result.liftSlopePerDeg, 3)} per degree`}
                icon={Gauge}
              />
              <ToolMetric
                label="Reduction from 2D"
                value={`${format(reductionPercent, 1)}%`}
                detail={`2D airfoil slope ${format(result.airfoilLiftSlopePerRad, 2)} 1/rad`}
                icon={TrendingDown}
              />
              <ToolMetric
                label="Downwash term"
                value={format(result.downwashFactor, 3)}
                detail={`AR ${format(result.aspectRatio, 1)}, e ${format(result.spanEfficiency, 2)}`}
                icon={Activity}
              />
            </ToolMetrics>

            <div className="border-border/70 mt-6 grid gap-3 border-t pt-5 text-sm">
              <DetailRow
                label="Ideal elliptic reference"
                value={`${format(result.idealEllipticSlopePerRad, 2)} 1/rad`}
              />
              <DetailRow label="Airfoil slope input" value={`${format(result.airfoilLiftSlopePerRad, 2)} 1/rad`} />
              <DetailRow label="Span efficiency" value={format(result.spanEfficiency, 3)} />
            </div>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="finite-wing-lift-slope result">
        {result && reductionPercent !== null ? (
          <ToolVisual
            title="Finite span lowers lift-curve slope"
            label={`${format((result.liftSlopePerRad / result.airfoilLiftSlopePerRad) * 100, 0)}% of 2D slope`}
            description="Wingtip vortices induce downwash, reducing effective angle of attack and flattening the finite-wing lift curve."
          >
            <FiniteWingLiftSlopeVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the lift-slope comparison.</ToolEmpty>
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
