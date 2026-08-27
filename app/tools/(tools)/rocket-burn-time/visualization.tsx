import type { RocketBurnTimeResult } from "@packages/backend/tools/logic/rocket-burn-time";
import { ToolArrowLine, ToolArrowMarker, type ToolArrowSize } from "../../components/tool-arrow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function RocketBurnTimeVisualization({ result }: { result: RocketBurnTimeResult }) {
  const burnMinutes = result.burnTimeS / 60;
  const totalImpulseMNs = result.totalImpulseNs / 1_000_000;
  const propellantTons = result.propellantMassKg / 1000;
  const massFlowFraction = clamp(result.massFlowKgS / Math.max(result.propellantMassKg / 300, 1), 0.12, 0.88);
  const flowArrowSize: ToolArrowSize = massFlowFraction > 0.58 ? "heavy" : "standard";
  const halfTimeMassKg = result.propellantMassKg / 2;

  return (
    <div className="grid min-w-0 gap-5">
      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(230px,0.38fr)]">
        <svg
          aria-label="Rocket burn time propellant depletion and thrust visualization"
          className="block aspect-[720/340] h-auto w-full max-w-full min-w-0"
          role="img"
          viewBox="0 0 720 340"
        >
          <defs>
            <ToolArrowMarker id="burn-flow-arrow" size={flowArrowSize} className="fill-primary" />
            <ToolArrowMarker id="burn-thrust-arrow" size="heavy" className="fill-secondary" />
            <linearGradient id="burn-plume-fill" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
            </linearGradient>
          </defs>

          <g aria-label="propellant tanks">
            <rect
              x="58"
              y="88"
              width="116"
              height="116"
              rx="18"
              className="fill-background stroke-border"
              strokeWidth="2"
            />
            <path d="M 76 186 H156 V106 H76 Z" className="fill-primary/12 stroke-primary/55" strokeWidth="2" />
            <path d="M 76 146 H156" className="stroke-primary" strokeDasharray="5 7" strokeWidth="2" />
            <text x="58" y="70" className="fill-foreground text-[15px] font-semibold">
              Propellant
            </text>
            <text x="58" y="226" className="fill-muted-foreground text-[12px]">
              {format(propellantTons, 1)} tonnes loaded
            </text>
          </g>

          <ToolArrowLine
            fromX={182}
            fromY={146}
            toX={278}
            toY={146}
            markerId="burn-flow-arrow"
            size={flowArrowSize}
            className="stroke-primary fill-none"
            strokeWidth={3 + massFlowFraction * 4}
          />
          <text x="194" y="126" className="fill-primary text-[13px] font-semibold">
            mdot {format(result.massFlowKgS, 1)} kg/s
          </text>

          <g aria-label="rocket engine">
            <rect
              x="292"
              y="102"
              width="86"
              height="88"
              rx="12"
              className="fill-background stroke-foreground"
              strokeWidth="3"
            />
            <path
              d="M 378 112 L 474 134 L 474 158 L 378 180 Z"
              className="fill-background stroke-foreground"
              strokeWidth="3"
            />
            <path d="M 474 116 C 544 90 596 102 650 146 C 596 190 544 202 474 176 Z" fill="url(#burn-plume-fill)" />
            {[122, 146, 170].map((y) => (
              <path
                key={y}
                d={`M 486 ${y} C 536 ${y - 22} 590 ${y - 12} 642 146`}
                className="stroke-secondary/70 fill-none"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
            ))}
            <ToolArrowLine
              fromX={442}
              fromY={220}
              toX={620}
              toY={220}
              markerId="burn-thrust-arrow"
              size="heavy"
              className="stroke-secondary"
              strokeWidth="5"
            />
            <text x="446" y="210" className="fill-secondary text-[13px] font-semibold">
              thrust {format(result.thrustN / 1000, 0)} kN
            </text>
            <text x="316" y="216" className="fill-muted-foreground text-[12px]">
              c = Isp g0 = {format(result.effectiveExhaustVelocityMps / 1000, 2)} km/s
            </text>
          </g>

          <g aria-label="burn timeline">
            <line x1="78" y1="284" x2="642" y2="284" className="stroke-border" strokeLinecap="round" strokeWidth="5" />
            <circle cx="78" cy="284" r="7" className="fill-primary" />
            <circle cx="360" cy="284" r="7" className="fill-background stroke-primary" strokeWidth="3" />
            <circle cx="642" cy="284" r="7" className="fill-secondary" />
            <text x="72" y="310" className="fill-muted-foreground text-[12px]">
              ignition
            </text>
            <text x="320" y="310" className="fill-muted-foreground text-[12px]">
              half propellant {format(halfTimeMassKg / 1000, 1)} t
            </text>
            <text x="598" y="310" className="fill-muted-foreground text-[12px]">
              burnout
            </text>
            <text x="300" y="270" className="fill-foreground text-[16px] font-semibold">
              {format(result.burnTimeS, 1)} s
            </text>
          </g>
        </svg>

        <div className="grid content-center gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Mass-flow link</p>
            <p className="text-foreground mt-1 font-mono text-base">mdot = T / (Isp g0)</p>
          </div>
          <div>
            <p className="text-muted-foreground">Burn duration</p>
            <p className="text-foreground mt-1 font-semibold tabular-nums">
              {format(result.burnTimeS, 1)} s / {format(burnMinutes, 2)} min
            </p>
            <p className="text-muted-foreground mt-1 text-xs">{format(result.propellantMassKg, 0)} kg propellant</p>
          </div>
          <div>
            <p className="text-muted-foreground">Total impulse</p>
            <p className="text-foreground mt-1 font-semibold tabular-nums">{format(totalImpulseMNs, 2)} MN s</p>
            <p className="text-muted-foreground mt-1 text-xs">equal to thrust times burn time</p>
          </div>
          <div>
            <p className="text-muted-foreground">Specific impulse</p>
            <p className="text-foreground mt-1 font-semibold tabular-nums">
              {format(result.specificImpulseS, 0)} s to {format(result.effectiveExhaustVelocityMps / 1000, 2)} km/s
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
