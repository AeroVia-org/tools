"use client";

import type { SpecificImpulseResult } from "@packages/backend/tools/logic/specific-impulse-converter";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

interface SpecificImpulseVisualizationProps {
  result: SpecificImpulseResult;
  references: Array<{
    value: number;
    unit: string;
    application: string;
    description: string;
  }>;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function SpecificImpulseVisualization({ result, references }: SpecificImpulseVisualizationProps) {
  const secondsScale = clamp(result.seconds / 3200, 0, 1);
  const exhaustScale = clamp(result.effectiveExhaustVelocity / 32_000, 0, 1);
  const markerX = 78 + secondsScale * 510;
  const plumeLength = 74 + exhaustScale * 160;
  const sortedReferences = [...references].sort((a, b) => a.value - b.value);

  return (
    <div className="min-w-0 overflow-hidden">
      <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)]">
        <div className="min-h-[420px] p-4 sm:p-6">
          <svg
            aria-label="Specific impulse and exhaust velocity visualization"
            className="h-full min-h-[380px] w-full"
            role="img"
            viewBox="0 0 720 420"
          >
            <defs>
              <linearGradient id="isp-plume" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" className="[stop-color:hsl(var(--primary))]" stopOpacity="0.85" />
                <stop offset="55%" className="[stop-color:hsl(var(--secondary))]" stopOpacity="0.45" />
                <stop offset="100%" className="[stop-color:hsl(var(--accent))]" stopOpacity="0.05" />
              </linearGradient>
              <ToolArrowMarker id="isp-arrow" size="heavy" className="fill-primary" />
            </defs>

            <rect x="28" y="34" width="664" height="356" rx="20" className="fill-background/80 stroke-border" />

            <g aria-label="engine exhaust">
              <path
                d="M158 136 L252 164 L252 256 L158 284 C176 238 176 182 158 136 Z"
                className="fill-card stroke-foreground"
                strokeWidth="2"
              />
              <rect x="222" y="168" width="42" height="84" rx="12" className="fill-muted stroke-border" />
              <path
                d={`M252 178 C${310 + plumeLength * 0.4} 126 ${368 + plumeLength} 120 ${514 + plumeLength * 0.22} 210 C${368 + plumeLength} 300 ${310 + plumeLength * 0.4} 294 252 242 Z`}
                fill="url(#isp-plume)"
              />
              <ToolArrowLine
                fromX={280}
                fromY={210}
                toX={280 + plumeLength}
                toY={210}
                markerId="isp-arrow"
                size="heavy"
                className="stroke-primary"
                strokeWidth="5"
              />
              <text x="154" y="110" className="fill-foreground text-[18px] font-semibold">
                Effective exhaust velocity
              </text>
              <text x="294" y="194" className="fill-foreground text-[14px] font-semibold">
                {result.effectiveExhaustVelocity.toLocaleString(undefined, { maximumFractionDigits: 0 })} m/s
              </text>
              <text x="154" y="316" className="fill-muted-foreground text-[12px]">
                Isp in seconds converts directly through ve = Isp × g₀
              </text>
            </g>

            <g aria-label="specific impulse scale">
              <text x="78" y="356" className="fill-muted-foreground text-[12px]">
                low chemical / cold gas
              </text>
              <text x="588" y="356" textAnchor="end" className="fill-muted-foreground text-[12px]">
                electric propulsion
              </text>
              <rect x="78" y="326" width="510" height="14" rx="7" className="fill-muted" />
              <rect x="78" y="326" width={510 * secondsScale} height="14" rx="7" className="fill-primary" />
              {sortedReferences.map((reference) => {
                const x = 78 + clamp(reference.value / 3200, 0, 1) * 510;
                return (
                  <g key={reference.application}>
                    <line x1={x} y1="314" x2={x} y2="348" className="stroke-border" />
                    <circle cx={x} cy="333" r="4" className="fill-background stroke-muted-foreground" />
                  </g>
                );
              })}
              <line x1={markerX} y1="306" x2={markerX} y2="354" className="stroke-foreground" strokeWidth="3" />
              <circle cx={markerX} cy="306" r="7" className="fill-primary" />
              <text x={markerX} y="294" textAnchor="middle" className="fill-foreground text-[13px] font-semibold">
                {result.seconds.toFixed(1)} s
              </text>
            </g>
          </svg>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <h3 className="text-foreground text-xl font-semibold">Isp is exhaust velocity divided by g₀</h3>
          <p className="text-muted-foreground text-sm leading-6">
            Seconds can feel abstract, so the diagram keeps the equivalent exhaust velocity visible. Higher Isp means
            more impulse per unit propellant flow, not necessarily more thrust.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-muted-foreground text-xs">Specific impulse</div>
              <div className="text-foreground mt-1 text-lg font-semibold">{result.seconds.toFixed(1)} s</div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Exhaust velocity</div>
              <div className="text-foreground mt-1 text-lg font-semibold">
                {(result.effectiveExhaustVelocity / 1000).toFixed(3)} km/s
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Thrust per mass flow</div>
              <div className="text-foreground mt-1 text-lg font-semibold">
                {result.thrustPerMassFlow.toLocaleString(undefined, { maximumFractionDigits: 0 })} N/(kg/s)
              </div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Category</div>
              <div className="text-foreground mt-1 text-lg font-semibold">{result.performanceCategory}</div>
            </div>
          </div>

          <div>
            <div className="text-foreground text-sm font-semibold">Common reference points</div>
            <div className="mt-3 space-y-3">
              {sortedReferences.map((reference) => (
                <div key={reference.application} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-sm">
                  <span className="text-muted-foreground">{reference.application}</span>
                  <span className="text-foreground font-medium">{reference.value.toLocaleString()} s</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
