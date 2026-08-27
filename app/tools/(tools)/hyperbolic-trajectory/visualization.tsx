"use client";

import type { HyperbolicFlybyResult } from "@packages/backend/tools/logic/hyperbolic-trajectory";
import { ToolArrowMarker } from "../../components/tool-arrow";

interface HyperbolicTrajectoryVisualizationProps {
  flyby: HyperbolicFlybyResult;
}

export function HyperbolicTrajectoryVisualization({ flyby }: HyperbolicTrajectoryVisualizationProps) {
  return (
    <div className="border-border bg-card overflow-hidden rounded-lg border">
      <div className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="min-h-[430px] p-4 sm:p-6">
          <svg
            aria-label="Hyperbolic trajectory flyby visualization"
            className="h-full min-h-[390px] w-full"
            role="img"
            viewBox="0 0 720 430"
          >
            <defs>
              <ToolArrowMarker id="hyperbola-arrow" size="heavy" className="fill-primary" />
            </defs>
            <rect x="28" y="34" width="664" height="336" rx="20" className="fill-background/80 stroke-border" />
            <circle cx="360" cy="220" r="54" className="fill-secondary/20 stroke-secondary" strokeWidth="4" />
            <path
              d="M90 322 C204 238 278 206 360 166 C460 118 548 104 634 88"
              className="stroke-primary fill-none"
              markerEnd="url(#hyperbola-arrow)"
              strokeLinecap="butt"
              strokeWidth="5"
            />
            <path
              d="M90 118 C214 192 286 210 360 274 C458 344 548 358 634 374"
              className="stroke-primary/40 fill-none"
              strokeDasharray="8 9"
              strokeLinecap="round"
              strokeWidth="4"
            />
            <line x1="110" y1="322" x2="610" y2="88" className="stroke-muted-foreground/60" strokeDasharray="7 8" />
            <line x1="110" y1="118" x2="610" y2="374" className="stroke-muted-foreground/60" strokeDasharray="7 8" />
            <text x="72" y="82" className="fill-foreground text-[22px] font-bold">
              Hyperbolic flyby
            </text>
            <text x="430" y="176" className="fill-muted-foreground text-[13px]">
              turn angle {flyby.turnAngleDeg.toFixed(2)}°
            </text>
            <text x="280" y="302" className="fill-muted-foreground text-[13px]">
              periapsis radius {flyby.periapsisRadiusKm.toFixed(0)} km
            </text>
          </svg>
        </div>
        <div className="space-y-5 p-5 sm:p-6">
          <h3 className="text-foreground text-xl font-semibold">Positive orbital energy gives V∞</h3>
          <p className="text-muted-foreground text-sm leading-6">
            Higher v-infinity increases C3 and eccentricity, which reduces the achievable gravity-assist bending angle.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Metric label="Eccentricity" value={flyby.eccentricity.toFixed(4)} />
            <Metric label="Semi-major axis" value={`${flyby.semiMajorAxisKm.toFixed(0)} km`} />
            <Metric label="V∞" value={`${flyby.hyperbolicExcessVelocityKms.toFixed(2)} km/s`} />
            <Metric label="Vp" value={`${flyby.periapsisVelocityKms.toFixed(2)} km/s`} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-muted-foreground text-xs">{label}</div>
      <div className="text-foreground mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}
