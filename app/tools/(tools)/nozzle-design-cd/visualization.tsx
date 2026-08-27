"use client";

import type { IdealNozzleResult } from "@packages/backend/tools/logic/nozzle-design-cd";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

interface NozzleVisualizationProps {
  result: IdealNozzleResult;
}

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function expansionLabel(state: IdealNozzleResult["expansionState"]) {
  if (state === "ideally-expanded") {
    return "matched to ambient";
  }

  return state === "underexpanded" ? "exit pressure above ambient" : "exit pressure below ambient";
}

export default function NozzleVisualization({ result }: NozzleVisualizationProps) {
  const throatHalfHeight = 24;
  const exitHalfHeight = clamp(throatHalfHeight * Math.sqrt(result.exitAreaRatio), 58, 94);
  const exitPressureKpa = result.exitPressurePa / 1000;
  const ambientPressureKpa = result.ambientPressurePa / 1000;
  const exitAmbientPressureRatio = exitPressureKpa / ambientPressureKpa;
  const plumeSpread =
    result.expansionState === "underexpanded" ? 46 : result.expansionState === "overexpanded" ? 12 : 26;

  return (
    <div className="border-border/70 min-w-0 border-t pt-5">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2 className="text-foreground text-xl font-semibold">C-D nozzle expansion</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            A choked throat fixes mass flow, then the diverging section turns chamber pressure into exit velocity.
          </p>
        </div>
        <p className="text-muted-foreground text-sm tabular-nums">M exit {format(result.exitMach, 2)}</p>
      </div>

      <svg
        aria-label="Converging-diverging nozzle with choked throat and exit plume"
        className="block h-[280px] w-full min-w-0"
        role="img"
        viewBox="0 0 720 280"
      >
        <defs>
          <linearGradient id="nozzle-core-gradient" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-3)" stopOpacity="0.26" />
            <stop offset="50%" stopColor="var(--chart-2)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.42" />
          </linearGradient>
          <ToolArrowMarker id="nozzle-flow-arrow" size="compact" fill="var(--chart-1)" />
        </defs>

        <path
          d={`M 58 64 H 132 C 222 64 270 110 318 ${140 - throatHalfHeight} C 430 104 504 ${
            140 - exitHalfHeight
          } 612 ${140 - exitHalfHeight} M 58 216 H 132 C 222 216 270 170 318 ${140 + throatHalfHeight} C 430 176 504 ${
            140 + exitHalfHeight
          } 612 ${140 + exitHalfHeight}`}
          className="stroke-foreground fill-none"
          strokeLinecap="round"
          strokeWidth="3"
        />
        <path
          d={`M 76 102 H 140 C 216 102 266 126 318 ${140 - throatHalfHeight} C 420 122 498 ${
            140 - exitHalfHeight
          } 596 ${140 - exitHalfHeight} V ${140 + exitHalfHeight} C 498 ${140 + exitHalfHeight} 420 158 318 ${
            140 + throatHalfHeight
          } C 266 154 216 178 140 178 H 76 Z`}
          fill="url(#nozzle-core-gradient)"
        />
        <line x1="318" x2="318" y1="82" y2="198" stroke="var(--chart-2)" strokeDasharray="6 7" strokeWidth="2.4" />
        <line
          x1="612"
          x2="612"
          y1={140 - exitHalfHeight}
          y2={140 + exitHalfHeight}
          stroke="var(--chart-1)"
          strokeWidth="4"
        />

        <ToolArrowLine
          fromX={94}
          fromY={140}
          toX={590}
          toY={140}
          markerId="nozzle-flow-arrow"
          size="compact"
          fill="none"
          stroke="var(--chart-1)"
          strokeWidth="3.2"
        />

        <path
          d={`M 612 ${140 - exitHalfHeight + 10} C 654 ${140 - plumeSpread} 682 ${
            140 - plumeSpread
          } 704 ${140 - plumeSpread / 2} M 612 ${140 + exitHalfHeight - 10} C 654 ${140 + plumeSpread} 682 ${
            140 + plumeSpread
          } 704 ${140 + plumeSpread / 2}`}
          className="stroke-primary fill-none"
          strokeLinecap="round"
          strokeWidth="2.5"
        />

        <circle cx="318" cy="140" r="8" className="fill-background" stroke="var(--chart-2)" strokeWidth="3" />
        <text x="286" y="56" className="fill-muted-foreground text-[16px] font-medium">
          Throat
        </text>
        <text x="291" y="90" className="fill-foreground text-[17px] font-semibold">
          M 1
        </text>
        <text x="528" y="62" className="fill-muted-foreground text-[16px] font-medium">
          Exit plane
        </text>
      </svg>

      <div className="grid gap-4 text-sm sm:grid-cols-4">
        <Readout
          label="Pressure match"
          value={`p_e/p_a ${format(exitAmbientPressureRatio, 2)}`}
          detail={expansionLabel(result.expansionState)}
        />
        <Readout
          label="Area ratio"
          value={`A_e/A_t ${format(result.exitAreaRatio, 3)}`}
          detail="sets the supersonic branch"
        />
        <Readout
          label="Mass flow"
          value={`${format(result.massFlowKgS, 2)} kg/s`}
          detail="fixed at the choked throat"
        />
        <Readout
          label="Thrust"
          value={`${format(result.totalThrustN / 1000, 2)} kN`}
          detail={`momentum plus pressure term, ${expansionLabel(result.expansionState)}`}
        />
      </div>
    </div>
  );
}

function Readout({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p className="text-foreground mt-1 text-lg font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}
