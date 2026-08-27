"use client";

import { Activity, Database, Radio, Signal } from "lucide-react";
import { useState } from "react";

import { calculateShannonCapacity } from "@packages/backend/tools/logic/shannon-capacity";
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

function calculateCapacityState(bandwidthMHz: string, snrDb: string) {
  try {
    const bandwidth = Number.parseFloat(bandwidthMHz);
    const snr = Number.parseFloat(snrDb);
    if ([bandwidth, snr].some(Number.isNaN)) throw new Error("Enter valid bandwidth and SNR values.");
    return { result: calculateShannonCapacity({ bandwidthHz: bandwidth * 1e6, snrDb: snr }), error: null };
  } catch (error) {
    return { result: null, error: error instanceof Error ? error.message : "Unable to calculate Shannon capacity." };
  }
}

export default function ShannonCapacityCalculatorPage() {
  const [bandwidthMHz, setBandwidthMHz] = useState("1");
  const [snrDb, setSnrDb] = useState("10");
  const { result, error } = calculateCapacityState(bandwidthMHz, snrDb);

  return (
    <ToolPage toolKey="shannon-capacity">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="shannon-bandwidth"
            label="Channel bandwidth"
            unit="MHz"
            min="0.000001"
            step="0.1"
            value={bandwidthMHz}
            onChange={(event) => setBandwidthMHz(event.target.value)}
          />
          <ToolNumberField
            id="shannon-snr"
            label="Signal-to-noise ratio"
            unit="dB"
            step="0.5"
            value={snrDb}
            onChange={(event) => setSnrDb(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Shannon capacity result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Channel capacity limit"
              label={`${format(result.capacityMbps, 3)} Mbps`}
              description="The existing interactive chart shows the logarithmic SNR payoff and the linear capacity gain from bandwidth."
            >
              <Visualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Database}
                label="Channel capacity"
                value={`${format(result.capacityMbps, 3)} Mbps`}
                detail={`${format(result.capacityBps, 0)} bps`}
              />
              <ToolMetric
                icon={Signal}
                label="Spectral efficiency"
                value={`${format(result.spectralEfficiencyBpsPerHz, 3)} bit/s/Hz`}
                detail="At the Shannon limit"
              />
              <ToolMetric
                icon={Radio}
                label="Signal-to-noise ratio"
                value={`${format(result.snrDb)} dB`}
                detail={`${format(result.snrLinear, 3)} linear power ratio`}
              />
              <ToolMetric
                icon={Activity}
                label="Required Eb/N0"
                value={`${format(result.requiredEbN0Db)} dB`}
                detail={`${format(result.requiredEbN0Linear, 3)} linear`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the channel-capacity visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
