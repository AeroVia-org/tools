import type { GroundTrackRepeatCycleResult } from "@packages/backend/tools/logic/ground-track-repeat-cycle";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

export default function GroundTrackRepeatCycleVisualization({ result }: { result: GroundTrackRepeatCycleResult }) {
  const plot = { x: 70, y: 34, width: 520, height: 210 };
  const shiftPx = Math.min(160, (result.longitudeShiftPerOrbitDeg / 360) * plot.width);
  const track = `M ${plot.x} 139 C 148 52 238 52 330 139 S 512 226 ${plot.x + plot.width} 139`;

  return (
    <div className="min-w-0">
      <svg
        aria-label="Two consecutive schematic ground tracks separated by Earth rotation during one orbit"
        className="block aspect-[660/300] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 660 300"
      >
        <defs>
          <clipPath id="ground-track-plot-clip">
            <rect x={plot.x} y={plot.y} width={plot.width} height={plot.height} />
          </clipPath>
          <ToolArrowMarker id="ground-track-shift-arrow" size="compact" className="fill-secondary" />
        </defs>

        {[-120, -60, 0, 60, 120].map((longitude) => (
          <line
            key={longitude}
            x1={plot.x + ((longitude + 180) / 360) * plot.width}
            x2={plot.x + ((longitude + 180) / 360) * plot.width}
            y1={plot.y}
            y2={plot.y + plot.height}
            className="stroke-border"
            strokeDasharray="4 7"
            strokeWidth="1.5"
          />
        ))}
        <line x1={plot.x} x2={plot.x + plot.width} y1="139" y2="139" className="stroke-border" strokeWidth="1.5" />

        <g clipPath="url(#ground-track-plot-clip)">
          <path d={track} className="stroke-primary fill-none" strokeLinecap="round" strokeWidth="4" />
          <path
            d={track}
            className="stroke-secondary fill-none"
            strokeLinecap="round"
            strokeWidth="3"
            transform={`translate(${-shiftPx} 0)`}
          />
        </g>
        <circle cx="330" cy="139" r="6" className="fill-primary" />
        <circle cx={330 - shiftPx} cy="139" r="6" className="fill-secondary" />
        <ToolArrowLine
          fromX={330 - shiftPx}
          fromY={238}
          toX={330}
          toY={238}
          markerId="ground-track-shift-arrow"
          startMarkerId="ground-track-shift-arrow"
          size="compact"
          className="stroke-secondary"
          strokeWidth="2"
        />
        <text x={330 - shiftPx / 2} y="264" className="fill-secondary text-[13px] font-semibold" textAnchor="middle">
          Δλ {format(result.longitudeShiftPerOrbitDeg, 2)}°
        </text>
        <text x="450" y="82" className="fill-primary text-[12px] font-semibold">
          Pass 1
        </text>
        <text x="450" y="104" className="fill-secondary text-[12px] font-semibold">
          Pass 2
        </text>
      </svg>
    </div>
  );
}
