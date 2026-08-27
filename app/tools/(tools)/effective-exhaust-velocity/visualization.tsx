import type { EffectiveExhaustVelocityResult } from "@packages/backend/tools/logic/effective-exhaust-velocity";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

export default function EffectiveExhaustVelocityVisualization({ result }: { result: EffectiveExhaustVelocityResult }) {
  const velocityKmS = result.effectiveExhaustVelocityMps / 1000;

  return (
    <div className="min-w-0">
      <svg
        aria-label="Propellant flowing smoothly through a converging-diverging nozzle and leaving at the effective exhaust velocity"
        className="block aspect-[660/270] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 660 270"
      >
        <defs>
          <ToolArrowMarker id="effective-flow-arrow" className="fill-primary" />
          <linearGradient id="effective-exhaust-plume" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.46" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M 104 74 H 254 C 300 74 324 98 350 119 C 378 98 414 78 466 62 V 208 C 414 192 378 172 350 151 C 324 172 300 196 254 196 H 104 Z"
          className="fill-background stroke-foreground"
          strokeLinejoin="round"
          strokeWidth="3"
        />

        {[-1, 0, 1].map((offset) => (
          <path
            key={offset}
            d={`M 58 ${135 + offset * 34} C 190 ${135 + offset * 34} 294 ${135 + offset * 25} 350 ${
              135 + offset * 10
            } C 392 ${135 + offset * 12} 430 ${135 + offset * 34} 456 ${135 + offset * 52}`}
            className="stroke-primary/55 fill-none"
            strokeLinecap="round"
            strokeWidth="3"
          />
        ))}

        <path d="M 466 62 C 530 84 582 98 632 135 C 582 172 530 186 466 208 Z" fill="url(#effective-exhaust-plume)" />
        <ToolArrowLine
          fromX={482}
          fromY={135}
          toX={614}
          toY={135}
          markerId="effective-flow-arrow"
          className="stroke-primary fill-none"
          strokeWidth="3"
        />
        <text x="548" y="112" className="fill-foreground text-[15px] font-semibold" textAnchor="middle">
          c = {format(velocityKmS, 2)} km/s
        </text>
      </svg>
    </div>
  );
}
