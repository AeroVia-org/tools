"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { Gauge, Mountain, TrendingUp } from "lucide-react";

import { calculateServiceCeilingEstimator } from "@packages/backend/tools/logic/service-ceiling-estimator";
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
import ServiceCeilingEstimatorVisualization from "./visualization";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const FPM_TO_MPS = 0.00508;
const FPM_PER_KFT_TO_MPS_PER_KM = 0.016666666666666666;
const MPS_TO_FPM = 196.8503937007874;

const inputs = [
  {
    key: "seaLevelRateOfClimbMps",
    label: "Sea-level climb rate",
    unit: "m/s",
    defaultValue: "12",
    unitOptions: [
      { value: "m/s", label: "m/s" },
      { value: "ft/min", label: "fpm" },
    ],
    metricUnit: "m/s",
    imperialUnit: "ft/min",
    convertValue: (value: number, unit: string) => (unit === "ft/min" ? value * FPM_TO_MPS : value),
    convertDefaultValue: (value: number, unit: string) => (unit === "ft/min" ? value / FPM_TO_MPS : value),
  },
  {
    key: "serviceCeilingRateMps",
    label: "Ceiling climb-rate threshold",
    unit: "m/s",
    defaultValue: "0.508",
    unitOptions: [
      { value: "m/s", label: "m/s" },
      { value: "ft/min", label: "fpm" },
    ],
    metricUnit: "m/s",
    imperialUnit: "ft/min",
    convertValue: (value: number, unit: string) => (unit === "ft/min" ? value * FPM_TO_MPS : value),
    convertDefaultValue: (value: number, unit: string) => (unit === "ft/min" ? value / FPM_TO_MPS : value),
  },
  {
    key: "climbRateLossPer1000m",
    label: "Climb-rate loss",
    unit: "m/s/km",
    defaultValue: "1.1",
    unitOptions: [
      { value: "m/s/km", label: "m/s/km" },
      { value: "ft/min/kft", label: "fpm/kft" },
    ],
    metricUnit: "m/s/km",
    imperialUnit: "ft/min/kft",
    convertValue: (value: number, unit: string) => (unit === "ft/min/kft" ? value * FPM_PER_KFT_TO_MPS_PER_KM : value),
    convertDefaultValue: (value: number, unit: string) =>
      unit === "ft/min/kft" ? value / FPM_PER_KFT_TO_MPS_PER_KM : value,
  },
];

export default function ServiceCeilingEstimatorPage() {
  const units = useToolUnits();
  const { fields, result, error } = useNumericToolForm({
    inputs,
    calculate: (values) =>
      calculateServiceCeilingEstimator({
        seaLevelRateOfClimbMps: values.seaLevelRateOfClimbMps,
        serviceCeilingRateMps: values.serviceCeilingRateMps,
        climbRateLossPer1000m: values.climbRateLossPer1000m,
      }),
  });

  return (
    <ToolPage toolKey="service-ceiling-estimator">
      <ToolConsole>
        <NumericToolFields toolKey="service-ceiling-estimator" fields={fields} columns="one" />
        <ToolError message={error} />

        {result && (
          <>
            <Separator className="my-6" />
            <ToolMetrics>
              <ToolMetric
                label="Service ceiling"
                value={`${units.format(result.serviceCeilingM, "m", 2)}`}
                detail={`${units.format(result.serviceCeilingFt, "ft", 0)} at threshold climb rate`}
                icon={Mountain}
              />
              <ToolMetric
                label="Absolute ceiling"
                value={`${units.format(result.absoluteCeilingM, "m", 2)}`}
                detail={`${units.format(result.absoluteCeilingFt, "ft", 0)} at zero climb rate`}
                icon={Gauge}
              />
              <ToolMetric
                label="Climb margin"
                value={`${units.format(result.absoluteCeilingM - result.serviceCeilingM, "m", 2)}`}
                detail="between service and absolute ceiling"
                icon={TrendingUp}
              />
            </ToolMetrics>
          </>
        )}
      </ToolConsole>

      <ToolOutput aria-label="service-ceiling-estimator result">
        {result ? (
          <ToolVisual
            title="Climb-rate lapse"
            label={`${format(result.serviceCeilingRateMps * MPS_TO_FPM, 0)} ft/min threshold`}
            description="Service ceiling occurs where the climb-rate curve meets the selected threshold; absolute ceiling is where it reaches zero."
          >
            <ServiceCeilingEstimatorVisualization result={result} />
          </ToolVisual>
        ) : (
          <ToolEmpty>Correct the inputs to restore the ceiling profile.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
