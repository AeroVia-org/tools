"use client";

import { Activity, Fan, Gauge, Waves } from "lucide-react";
import { useState } from "react";

import {
  calculateExpansionFan,
  calculatePrandtlMeyerFunction,
} from "@packages/backend/tools/logic/prandtl-meyer-expansion";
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
import { PrandtlMeyerVisualization } from "./visualization";

function calculateExpansionState(upstreamMach: string, turnAngleDeg: string, gamma: string) {
  try {
    const parsed = {
      upstreamMach: Number.parseFloat(upstreamMach),
      turnAngleDeg: Number.parseFloat(turnAngleDeg),
      gamma: Number.parseFloat(gamma),
    };
    if (Object.values(parsed).some(Number.isNaN)) {
      throw new Error("Enter valid numbers for Mach number, turn angle, and gamma.");
    }
    return {
      upstream: calculatePrandtlMeyerFunction({ mach: parsed.upstreamMach, gamma: parsed.gamma }),
      fan: calculateExpansionFan(parsed),
      error: null,
    };
  } catch (error) {
    return {
      upstream: null,
      fan: null,
      error: error instanceof Error ? error.message : "Unable to calculate Prandtl-Meyer expansion.",
    };
  }
}

export default function PrandtlMeyerExpansionPage() {
  const [upstreamMach, setUpstreamMach] = useState("2");
  const [turnAngleDeg, setTurnAngleDeg] = useState("10");
  const [gamma, setGamma] = useState("1.4");
  const { upstream, fan, error } = calculateExpansionState(upstreamMach, turnAngleDeg, gamma);

  return (
    <ToolPage toolKey="prandtl-meyer-expansion">
      <ToolConsole>
        <FieldGroup>
          <ToolNumberField
            id="prandtl-meyer-mach"
            label="Upstream Mach number"
            value={upstreamMach}
            step="0.01"
            onChange={(event) => setUpstreamMach(event.target.value)}
          />
          <ToolNumberField
            id="prandtl-meyer-turn"
            label="Turn angle"
            unit="deg"
            value={turnAngleDeg}
            step="0.1"
            onChange={(event) => setTurnAngleDeg(event.target.value)}
          />
          <ToolNumberField
            id="prandtl-meyer-gamma"
            label="Specific heat ratio"
            value={gamma}
            step="0.001"
            onChange={(event) => setGamma(event.target.value)}
          />
        </FieldGroup>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Prandtl-Meyer expansion result">
        {upstream && fan ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Centered expansion fan"
              label={`M ${fan.upstreamMach.toFixed(2)} to ${fan.downstreamMach.toFixed(3)}`}
              description="The existing corner-flow view preserves the characteristic fan and upstream/downstream Mach angles."
            >
              <PrandtlMeyerVisualization fan={fan} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={Gauge}
                label="Downstream Mach number"
                value={fan.downstreamMach.toFixed(3)}
                detail={`From M1 ${fan.upstreamMach.toFixed(2)}`}
              />
              <ToolMetric
                icon={Fan}
                label="Expansion turn"
                value={`${fan.turnAngleDeg.toFixed(2)} deg`}
                detail="Centered fan"
              />
              <ToolMetric
                icon={Waves}
                label="Upstream Prandtl-Meyer angle"
                value={`${upstream.prandtlMeyerAngleDeg.toFixed(3)} deg`}
                detail={`Mach angle ${upstream.machAngleDeg.toFixed(2)} deg`}
              />
              <ToolMetric
                icon={Activity}
                label="Downstream Prandtl-Meyer angle"
                value={`${fan.downstreamPrandtlMeyerAngleDeg.toFixed(3)} deg`}
                detail={`Mach angle ${fan.downstreamMachAngleDeg.toFixed(2)} deg`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the expansion-fan visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
