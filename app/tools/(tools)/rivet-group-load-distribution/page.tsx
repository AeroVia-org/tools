"use client";

import { Bolt, MoveDown, RotateCw } from "lucide-react";

import { calculateRivetGroupLoadDistribution } from "@packages/backend/tools/logic/rivet-group-load-distribution";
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
import RivetGroupLoadDistributionVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const inputs = [
  { key: "appliedShearN", label: "Applied shear", unit: "N", defaultValue: "8000" },
  { key: "appliedMomentNm", label: "Applied moment", unit: "N m", defaultValue: "500" },
  { key: "fastenerCount", label: "Fastener count", unit: "count", defaultValue: "8" },
  { key: "groupRadiusMm", label: "Group radius", unit: "mm", defaultValue: "75" },
];

export default function RivetGroupLoadDistributionPage() {
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateRivetGroupLoadDistribution({
        appliedShearN: values.appliedShearN,
        appliedMomentNm: values.appliedMomentNm,
        fastenerCount: values.fastenerCount,
        groupRadiusMm: values.groupRadiusMm,
      }),
  });

  return (
    <ToolPage toolKey="rivet-group-load-distribution">
      <ToolConsole>
        <NumericToolFields toolKey="rivet-group-load-distribution" fields={fields} />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Governing fastener shear"
                value={`${format(result.conservativeMaxShearPerFastenerN)} N`}
                detail="direct and moment components aligned"
                icon={Bolt}
              />
              <ToolMetric
                label="Direct shear"
                value={`${format(result.directShearPerFastenerN)} N`}
                detail="equal load share P / n"
                icon={MoveDown}
              />
              <ToolMetric
                label="Moment shear"
                value={`${format(result.momentShearPerFastenerN)} N`}
                detail={`${result.governingMode.replace("-", " ")} case`}
                icon={RotateCw}
              />
            </ToolMetrics>
            <div className="border-border/70 mt-6 grid gap-3 border-t pt-5 text-sm">
              <DetailRow label="Orthogonal resultant" value={`${format(result.resultantShearPerFastenerN)} N`} />
              <DetailRow label="Minimum vector shear" value={`${format(result.minimumVectorShearPerFastenerN)} N`} />
              <DetailRow label="Sum of radius squared" value={`${format(result.sumRadiusSquaredM2)} m²`} />
              <DetailRow
                label="Load eccentricity"
                value={result.loadEccentricityM === null ? "not available" : `${format(result.loadEccentricityM)} m`}
              />
            </div>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="rivet-group-load-distribution result">
        {result ? (
          <ToolVisual
            title="Eccentric fastener group"
            label={`${format(result.conservativeMaxShearPerFastenerN / 1000)} kN peak`}
            description="Direct shear is shared equally; the eccentric moment adds tangential load that peaks on one side of the group."
          >
            <RivetGroupLoadDistributionVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the fastener-group result.</ToolEmpty>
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
