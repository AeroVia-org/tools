import type { BoundaryLayerThicknessResult } from "@packages/backend/tools/logic/boundary-layer-thickness";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function BoundaryLayerThicknessVisualization({ result }: { result: BoundaryLayerThicknessResult }) {
  const plateY = 186;
  const stationX = 474;
  const turbulentHeight = 112;
  const laminarHeight = clamp(
    turbulentHeight * (result.laminarThicknessM / Math.max(result.turbulentThicknessM, Number.EPSILON)),
    24,
    88,
  );
  const turbulentY = plateY - turbulentHeight;
  const laminarY = plateY - laminarHeight;

  return (
    <div className="min-w-0">
      <svg
        aria-label="Laminar and turbulent boundary layer thickness measured at the same plate station"
        className="block aspect-[640/250] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 640 250"
      >
        <defs>
          <ToolArrowMarker id="boundary-dimension-arrow" size="compact" className="fill-muted-foreground" />
        </defs>

        <path d={`M 76 ${plateY} H 560`} className="stroke-foreground" strokeLinecap="round" strokeWidth="4" />
        <path
          d={`M 88 ${plateY} C 220 ${plateY - 8} 356 ${plateY - 74} ${stationX} ${turbulentY}`}
          className="stroke-primary fill-none"
          strokeLinecap="round"
          strokeWidth="3"
        />
        <path
          d={`M 88 ${plateY} C 228 ${plateY - 4} 364 ${plateY - laminarHeight * 0.62} ${stationX} ${laminarY}`}
          className="stroke-secondary fill-none"
          strokeLinecap="round"
          strokeWidth="3"
        />
        <circle cx="88" cy={plateY} r="5" className="fill-foreground" />

        <ToolArrowLine
          fromX={510}
          fromY={turbulentY}
          toX={510}
          toY={plateY}
          markerId="boundary-dimension-arrow"
          startMarkerId="boundary-dimension-arrow"
          size="compact"
          className="stroke-muted-foreground"
          strokeWidth="1.5"
        />
        <line x1={stationX} x2="510" y1={turbulentY} y2={turbulentY} className="stroke-primary/50" strokeWidth="1.5" />
        <line x1={stationX} x2="510" y1={laminarY} y2={laminarY} className="stroke-secondary/60" strokeWidth="1.5" />
        <text x="526" y={turbulentY + 5} className="fill-primary text-[13px] font-semibold">
          δ Turbulent
        </text>
        <text x="526" y={laminarY + 5} className="fill-secondary text-[13px] font-semibold">
          δ Laminar
        </text>
        <text x="76" y="216" className="fill-muted-foreground text-[12px]">
          Leading Edge
        </text>
        <text x="430" y="216" className="fill-muted-foreground text-[12px]">
          Same Downstream Station
        </text>
      </svg>
    </div>
  );
}
