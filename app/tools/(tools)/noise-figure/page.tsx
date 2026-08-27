"use client";

import { RadioTower, Signal, Thermometer, TrendingUp } from "lucide-react";
import { useState } from "react";

import { calculateCascadedNoiseFigure } from "@packages/backend/tools/logic/noise-figure";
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
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const STAGE_NAMES = ["LNA", "Filter", "Mixer"];

function calculateNoiseFigureState(values: Array<{ name: string; noiseFigureDb: string; gainDb: string }>) {
  try {
    const stages = values.map((stage) => ({
      name: stage.name,
      noiseFigureDb: Number.parseFloat(stage.noiseFigureDb),
      gainDb: Number.parseFloat(stage.gainDb),
    }));
    if (stages.some((stage) => Number.isNaN(stage.noiseFigureDb) || Number.isNaN(stage.gainDb))) {
      throw new Error("Enter valid noise figure and gain values for all stages.");
    }
    return { result: calculateCascadedNoiseFigure({ stages }), error: null };
  } catch (error) {
    return {
      result: null,
      error: error instanceof Error ? error.message : "Unable to calculate cascaded noise figure.",
    };
  }
}

export default function NoiseFigureCalculatorPage() {
  const [stage1NoiseFigureDb, setStage1NoiseFigureDb] = useState("1");
  const [stage1GainDb, setStage1GainDb] = useState("15");
  const [stage2NoiseFigureDb, setStage2NoiseFigureDb] = useState("6");
  const [stage2GainDb, setStage2GainDb] = useState("10");
  const [stage3NoiseFigureDb, setStage3NoiseFigureDb] = useState("10");
  const [stage3GainDb, setStage3GainDb] = useState("20");

  const stageInputs = [
    {
      name: STAGE_NAMES[0],
      noiseFigureDb: stage1NoiseFigureDb,
      setNoiseFigureDb: setStage1NoiseFigureDb,
      gainDb: stage1GainDb,
      setGainDb: setStage1GainDb,
    },
    {
      name: STAGE_NAMES[1],
      noiseFigureDb: stage2NoiseFigureDb,
      setNoiseFigureDb: setStage2NoiseFigureDb,
      gainDb: stage2GainDb,
      setGainDb: setStage2GainDb,
    },
    {
      name: STAGE_NAMES[2],
      noiseFigureDb: stage3NoiseFigureDb,
      setNoiseFigureDb: setStage3NoiseFigureDb,
      gainDb: stage3GainDb,
      setGainDb: setStage3GainDb,
    },
  ];
  const { result, error } = calculateNoiseFigureState(stageInputs);
  const dominantStage = result
    ? result.stages.reduce((largest, stage) =>
        stage.contributionToTotalNoiseFactor > largest.contributionToTotalNoiseFactor ? stage : largest,
      )
    : null;

  return (
    <ToolPage toolKey="noise-figure">
      <ToolConsole>
        <div className="grid gap-6">
          {stageInputs.map((stage, index) => (
            <section key={stage.name}>
              <h2 className="text-foreground mb-4 text-base font-semibold">
                Stage {index + 1}: {stage.name}
              </h2>
              <FieldGroup>
                <ToolNumberField
                  id={`noise-figure-${index}`}
                  label="Noise figure"
                  unit="dB"
                  value={stage.noiseFigureDb}
                  min="0"
                  step="0.1"
                  onChange={(event) => stage.setNoiseFigureDb(event.target.value)}
                />
                <ToolNumberField
                  id={`noise-gain-${index}`}
                  label="Gain"
                  unit="dB"
                  value={stage.gainDb}
                  step="0.1"
                  onChange={(event) => stage.setGainDb(event.target.value)}
                />
              </FieldGroup>
            </section>
          ))}
        </div>
        <ToolError message={error} />
      </ToolConsole>

      <ToolOutput aria-label="Noise figure result">
        {result ? (
          <div className="grid min-w-0 gap-6">
            <ToolVisual
              title="Receiver chain"
              label={`${format(result.totalNoiseFigureDb, 3)} dB NF`}
              description="The existing charts show input-referred noise contribution and the shielding effect of upstream gain."
            >
              <Visualization result={result} />
            </ToolVisual>
            <Separator />
            <ToolMetrics>
              <ToolMetric
                icon={RadioTower}
                label="Total noise figure"
                value={`${format(result.totalNoiseFigureDb, 3)} dB`}
                detail={`Noise factor ${format(result.totalNoiseFactor, 4)}`}
              />
              <ToolMetric
                icon={Thermometer}
                label="Equivalent noise temperature"
                value={`${format(result.equivalentNoiseTemperatureK, 1)} K`}
                detail="Referenced to 290 K"
              />
              <ToolMetric
                icon={TrendingUp}
                label="Total gain"
                value={`${format(result.totalGainDb, 2)} dB`}
                detail={`${format(result.totalGainLinear, 0)} linear`}
              />
              <ToolMetric
                icon={Signal}
                label="Dominant contribution"
                value={dominantStage?.name ?? "Stage 1"}
                detail={`+${format(dominantStage?.contributionToTotalNoiseFactor ?? 0, 4)} noise-factor term`}
              />
            </ToolMetrics>
          </div>
        ) : (
          <ToolEmpty>Correct the inputs to restore the receiver-chain visualization.</ToolEmpty>
        )}
      </ToolOutput>
    </ToolPage>
  );
}
