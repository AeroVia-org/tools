import type { TurbopumpPowerEstimatorResult } from "@packages/backend/tools/logic/turbopump-power-estimator";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function TurbopumpPowerEstimatorVisualization({ result }: { result: TurbopumpPowerEstimatorResult }) {
  const shaftPowerKw = result.shaftPowerW / 1000;
  const hydraulicPowerKw = result.hydraulicPowerW / 1000;
  const lossPowerKw = (result.shaftPowerW - result.hydraulicPowerW) / 1000;
  const volumetricFlowLs = result.volumetricFlowM3S * 1000;
  const efficiencyPercent = result.pumpEfficiency * 100;
  const impellerSpin = clamp(result.pumpEfficiency, 0.18, 0.92);
  const outletPulse = clamp(result.pressureRiseMpa / 14, 0.2, 0.9);

  return (
    <div className="grid min-w-0 gap-5">
      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(230px,0.38fr)]">
        <svg
          aria-label="Turbopump mass flow, pressure rise, and shaft power visualization"
          className="block aspect-[720/340] h-auto w-full max-w-full min-w-0"
          role="img"
          viewBox="0 0 720 340"
        >
          <defs>
            <ToolArrowMarker id="turbopump-flow-arrow" size="heavy" className="fill-primary" />
            <ToolArrowMarker id="turbopump-power-arrow" size="heavy" className="fill-secondary" />
            <linearGradient id="turbopump-pressure-fill" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.12" />
              <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.36" />
            </linearGradient>
          </defs>

          <ToolArrowLine
            fromX={54}
            fromY={166}
            toX={220}
            toY={166}
            markerId="turbopump-flow-arrow"
            size="heavy"
            className="stroke-primary fill-none"
            strokeWidth="6"
          />
          <ToolArrowLine
            fromX={500}
            fromY={166}
            toX={666}
            toY={166}
            markerId="turbopump-flow-arrow"
            size="heavy"
            className="stroke-primary fill-none"
            strokeWidth={6 + outletPulse * 4}
          />
          <text x="70" y="137" className="fill-primary text-[13px] font-semibold">
            mdot {format(result.massFlowKgS, 1)} kg/s
          </text>
          <text x="524" y="137" className="fill-primary text-[13px] font-semibold">
            delta p {format(result.pressureRiseMpa, 2)} MPa
          </text>

          <g aria-label="centrifugal pump cutaway">
            <path
              d="M 236 116 C 288 54 394 62 454 116 C 506 164 484 254 404 282 C 324 310 240 268 224 194 C 218 166 220 138 236 116 Z"
              className="fill-background stroke-foreground"
              strokeWidth="3"
            />
            <path
              d="M 250 130 C 304 82 388 86 434 130 C 474 168 454 234 394 254 C 332 276 270 244 256 190 C 250 166 252 144 250 130 Z"
              fill="url(#turbopump-pressure-fill)"
            />
            <circle cx="354" cy="172" r="58" className="fill-background stroke-foreground" strokeWidth="3" />
            <circle cx="354" cy="172" r="14" className="fill-background stroke-secondary" strokeWidth="4" />
            {[0, 60, 120, 180, 240, 300].map((angle) => {
              const rotation = angle + impellerSpin * 20;

              return (
                <path
                  key={angle}
                  d="M 354 172 C 376 166 396 146 408 126"
                  className="stroke-secondary fill-none"
                  strokeLinecap="round"
                  strokeWidth="4"
                  transform={`rotate(${rotation} 354 172)`}
                />
              );
            })}
            <path
              d="M 404 136 C 446 138 474 148 502 166 C 474 184 446 194 404 196"
              className="fill-background stroke-foreground"
              strokeWidth="3"
            />
            <ToolArrowLine
              fromX={354}
              fromY={90}
              toX={354}
              toY={34}
              markerId="turbopump-power-arrow"
              size="heavy"
              className="stroke-secondary"
              strokeWidth="5"
            />
            <text x="374" y="54" className="fill-secondary text-[13px] font-semibold">
              shaft {format(shaftPowerKw, 1)} kW
            </text>
            <text x="278" y="300" className="fill-muted-foreground text-[12px]">
              impeller adds energy to the propellant
            </text>
          </g>

          <g aria-label="energy balance">
            <line x1="116" x2="604" y1="314" y2="314" className="stroke-border" strokeLinecap="round" strokeWidth="4" />
            <circle cx="116" cy="314" r="6" className="fill-secondary" />
            <circle cx="430" cy="314" r="6" className="fill-primary" />
            <circle cx="604" cy="314" r="6" className="fill-muted-foreground" />
            <text x="82" y="330" className="fill-muted-foreground text-[12px]">
              shaft input
            </text>
            <text x="382" y="330" className="fill-muted-foreground text-[12px]">
              hydraulic output
            </text>
            <text x="574" y="330" className="fill-muted-foreground text-[12px]">
              losses
            </text>
          </g>

          <text x="78" y="212" className="fill-muted-foreground text-[12px]">
            Q = {format(result.volumetricFlowM3S, 4)} m3/s
          </text>
          <text x="524" y="212" className="fill-foreground text-[15px] font-semibold">
            {format(hydraulicPowerKw, 1)} kW into fluid
          </text>
        </svg>

        <div className="grid content-center gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Pump power chain</p>
            <p className="text-foreground mt-1 font-mono text-base">Pshaft = delta-p Q / eta</p>
          </div>
          <div>
            <p className="text-muted-foreground">Volumetric flow</p>
            <p className="text-foreground mt-1 font-semibold tabular-nums">
              {format(volumetricFlowLs, 2)} L/s from {format(result.fluidDensityKgM3, 0)} kg/m3
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Power split</p>
            <p className="text-foreground mt-1 font-semibold tabular-nums">
              {format(hydraulicPowerKw, 2)} kW hydraulic
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              {format(lossPowerKw, 2)} kW lost at {format(efficiencyPercent, 0)}% efficiency
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Shaft drive</p>
            <p className="text-foreground mt-1 font-semibold tabular-nums">
              {format(shaftPowerKw, 2)} kW / {format(result.shaftPowerHp, 1)} hp
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
