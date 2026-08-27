import type { TsfcResult } from "@packages/backend/tools/logic/thrust-specific-fuel-consumption";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function TsfcVisualization({ result }: { result: TsfcResult }) {
  const exhaustLength = clamp(108 + result.thrustN / 6500, 110, 140);

  return (
    <div className="min-w-0">
      <svg
        aria-label="Fuel entering a turbine engine while exhaust momentum produces an opposing thrust reaction"
        className="block aspect-[660/280] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 660 280"
      >
        <defs>
          <ToolArrowMarker id="tsfc-flow-arrow" className="fill-primary" />
          <ToolArrowMarker id="tsfc-fuel-arrow" fill="var(--chart-4)" />
          <ToolArrowMarker id="tsfc-thrust-arrow" className="fill-secondary" />
          <linearGradient id="tsfc-exhaust" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <ToolArrowLine
          fromX={64}
          fromY={140}
          toX={176}
          toY={140}
          markerId="tsfc-flow-arrow"
          className="stroke-primary/55 fill-none"
          strokeWidth="3"
        />
        <text x="64" y="116" className="fill-muted-foreground text-[16px]">
          Airflow
        </text>

        <path
          d="M 204 100 H 344 C 380 100 410 112 444 128 V 152 C 410 168 380 180 344 180 H 204 C 180 158 180 122 204 100 Z"
          className="fill-background stroke-foreground"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <ToolArrowLine
          fromX={328}
          fromY={42}
          toX={328}
          toY={88}
          markerId="tsfc-fuel-arrow"
          fill="none"
          stroke="var(--chart-4)"
          strokeWidth="3"
        />
        <text x="328" y="28" className="fill-chart-4 text-[16px] font-semibold" textAnchor="middle">
          Fuel Flow ṁf (kg/s)
        </text>

        <path
          d={`M 444 118 C ${444 + exhaustLength * 0.56} 104 ${444 + exhaustLength} 112 ${444 + exhaustLength} 140 C ${
            444 + exhaustLength
          } 168 ${444 + exhaustLength * 0.56} 176 444 162 Z`}
          fill="url(#tsfc-exhaust)"
        />
        <ToolArrowLine
          fromX={466}
          fromY={140}
          toX={432 + exhaustLength}
          toY={140}
          markerId="tsfc-flow-arrow"
          className="stroke-primary fill-none"
          strokeWidth="3"
        />
        <text x="526" y="106" className="fill-primary text-[16px] font-semibold" textAnchor="middle">
          Exhaust
        </text>

        <ToolArrowLine
          fromX={306}
          fromY={224}
          toX={206}
          toY={224}
          markerId="tsfc-thrust-arrow"
          className="stroke-secondary fill-none"
          strokeWidth="3"
        />
        <ToolArrowLine
          fromX={354}
          fromY={224}
          toX={454}
          toY={224}
          markerId="tsfc-flow-arrow"
          className="stroke-primary fill-none"
          strokeWidth="3"
        />
        <text x="252" y="250" className="fill-secondary text-[16px] font-semibold" textAnchor="middle">
          Thrust F (N)
        </text>
        <text x="408" y="250" className="fill-primary text-[16px] font-semibold" textAnchor="middle">
          Momentum Flux (N)
        </text>
      </svg>
    </div>
  );
}
