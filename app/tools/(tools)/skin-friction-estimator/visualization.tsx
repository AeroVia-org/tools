import type { SkinFrictionEstimateResult } from "@packages/backend/tools/logic/skin-friction-estimator";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

export default function SkinFrictionVisualization({ result }: { result: SkinFrictionEstimateResult }) {
  const transitionX = 92 + 456 * (1 - result.turbulentFraction);
  const hasLaminarRegion = result.turbulentFraction < 0.98;
  const hasTurbulentRegion = result.turbulentFraction > 0.02;
  const boundaryPath = "M 92 178 C 220 172 380 118 548 72";

  return (
    <div className="min-w-0">
      <svg
        aria-label="Velocity gradient through a boundary layer creating wall shear on a flat plate"
        className="block aspect-[640/250] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 640 250"
      >
        <defs>
          <linearGradient id="skin-friction-layer" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.02" />
          </linearGradient>
          <ToolArrowMarker id="skin-friction-flow-arrow" size="compact" className="fill-primary" />
          <ToolArrowMarker id="skin-friction-shear-arrow" size="compact" className="fill-secondary" />
        </defs>

        <path d={`${boundaryPath} L 548 178 Z`} fill="url(#skin-friction-layer)" />
        <path d={boundaryPath} className="stroke-primary fill-none" strokeLinecap="round" strokeWidth="3" />
        <path d="M 78 178 H 566" className="stroke-foreground" strokeLinecap="round" strokeWidth="4" />

        {[52, 86, 120, 150].map((y, index) => (
          <ToolArrowLine
            key={y}
            fromX={104}
            fromY={y}
            toX={254 - index * 28}
            toY={y}
            markerId="skin-friction-flow-arrow"
            size="compact"
            className="stroke-primary fill-none"
            opacity={0.42 + index * 0.14}
            strokeWidth={index === 3 ? 2.5 : 3}
          />
        ))}
        <text x="104" y="34" className="fill-muted-foreground text-[15px]">
          Velocity Falls Toward the Wall
        </text>

        <ToolArrowLine
          fromX={294}
          fromY={194}
          toX={444}
          toY={194}
          markerId="skin-friction-shear-arrow"
          size="compact"
          className="stroke-secondary fill-none"
          strokeWidth="3"
        />
        <text x="294" y="232" className="fill-secondary text-[15px] font-semibold">
          Wall Shear τw
        </text>

        {hasLaminarRegion && hasTurbulentRegion && (
          <line
            x1={transitionX}
            x2={transitionX}
            y1="66"
            y2="178"
            className="stroke-muted-foreground"
            strokeDasharray="4 6"
            strokeWidth="1.5"
          />
        )}
        {hasLaminarRegion && (
          <text
            x={hasTurbulentRegion ? (92 + transitionX) / 2 : 220}
            y="220"
            className="fill-foreground text-[15px] font-semibold"
            textAnchor="middle"
          >
            Laminar
          </text>
        )}
        {hasTurbulentRegion && (
          <text
            x={hasLaminarRegion ? Math.min(500, (transitionX + 548) / 2) : 470}
            y="166"
            className="fill-foreground text-[15px] font-semibold"
            textAnchor="middle"
          >
            Turbulent
          </text>
        )}
      </svg>
    </div>
  );
}
