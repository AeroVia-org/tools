import type { PitotStaticAirspeedResult } from "@packages/backend/tools/logic/pitot-static-airspeed";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function PitotStaticVisualization({ result }: { result: PitotStaticAirspeedResult }) {
  const pressureGap = clamp(22 + (result.differentialPressurePa / 7000) * 34, 22, 56);
  const staticY = 192;
  const totalY = staticY - pressureGap + 6;

  return (
    <div className="min-w-0">
      <svg
        aria-label="Pitot-static probe comparing total pressure at the nose with static pressure at the side port"
        className="block aspect-[640/230] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 640 230"
      >
        <defs>
          <ToolArrowMarker id="pitot-flow-arrow" className="fill-primary" />
        </defs>

        <ToolArrowLine
          fromX={70}
          fromY={106}
          toX={232}
          toY={106}
          markerId="pitot-flow-arrow"
          className="stroke-primary fill-none"
          strokeWidth="4"
        />

        <path
          d="M 292 78 H 548 Q 576 78 576 106 Q 576 134 548 134 H 292 Q 256 106 292 78 Z"
          className="fill-background stroke-foreground"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <circle cx="274" cy="106" r="7" className="fill-background stroke-secondary" strokeWidth="3" />
        <circle cx="446" cy="78" r="6" className="fill-background stroke-primary" strokeWidth="3" />

        <path d={`M 274 114 V ${totalY} H 474`} className="stroke-secondary fill-none" strokeWidth="2.5" />
        <path d={`M 446 86 V ${staticY} H 474`} className="stroke-primary fill-none" strokeWidth="2.5" />
        <circle cx="474" cy={totalY} r="5" className="fill-secondary" />
        <circle cx="474" cy={staticY} r="5" className="fill-primary" />
        <line
          x1="474"
          x2="540"
          y1={totalY}
          y2={totalY}
          className="stroke-muted-foreground"
          strokeDasharray="4 5"
          strokeWidth="1.5"
        />
        <line
          x1="474"
          x2="540"
          y1={staticY}
          y2={staticY}
          className="stroke-muted-foreground"
          strokeDasharray="4 5"
          strokeWidth="1.5"
        />
        <line
          x1="540"
          x2="540"
          y1={totalY}
          y2={staticY}
          className="stroke-muted-foreground"
          strokeDasharray="4 5"
          strokeWidth="2"
        />

        <text x="151" y="82" className="fill-muted-foreground text-[18px]" textAnchor="middle">
          Airflow
        </text>
        <text x="258" y="62" className="fill-foreground text-[19px] font-semibold">
          p₀
        </text>
        <text x="438" y="62" className="fill-foreground text-[19px] font-semibold">
          p
        </text>
        <text x="554" y={(totalY + staticY) / 2 + 6} className="fill-muted-foreground text-[19px] font-semibold">
          Δp
        </text>
      </svg>
    </div>
  );
}
