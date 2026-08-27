"use client";

import { MoveHorizontal, Ruler, ShieldCheck } from "lucide-react";

import { calculateStaticMarginCalculator } from "@packages/backend/tools/logic/static-margin";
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
import StaticMarginCalculatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "centerOfGravityM", label: "Center of gravity", unit: "m", defaultValue: "2.15" },
  { key: "neutralPointM", label: "Neutral point", unit: "m", defaultValue: "2.42" },
  { key: "referenceLengthM", label: "Reference length", unit: "m", defaultValue: "1.35" },
];

export default function StaticMarginCalculatorPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateStaticMarginCalculator({
        centerOfGravityM: values.centerOfGravityM,
        neutralPointM: values.neutralPointM,
        referenceLengthM: values.referenceLengthM,
      }),
  });

  return (
    <ToolPage toolKey="static-margin">
      <ToolConsole>
        <NumericToolFields toolKey="static-margin" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Static margin"
                value={`${format(result.staticMarginPercent)}%`}
                detail={result.stabilityState}
                icon={ShieldCheck}
              />
              <ToolMetric
                label="CG to neutral point"
                value={`${format(result.cgToNeutralPointM)} m`}
                detail="Positive when the neutral point is aft of the CG"
                icon={MoveHorizontal}
              />
              <ToolMetric label="Reference-length margin" value={`${format(result.staticMargin)} Lref`} icon={Ruler} />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="static-margin result">
        {result ? (
          <ToolVisual
            title="CG and neutral point"
            description="With stations increasing aft, the vehicle is statically stable when the CG is ahead of the neutral point."
          >
            <StaticMarginCalculatorVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the stability diagram.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
