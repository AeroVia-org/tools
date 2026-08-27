import type { ThermalRadiationBalanceResult } from "@packages/backend/tools/logic/thermal-radiation-balance";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

export default function ThermalRadiationBalanceVisualization({ result }: { result: ThermalRadiationBalanceResult }) {
  const radiator = { x: 316, y: 74, width: 78, height: 148 };
  const centerY = radiator.y + radiator.height / 2;

  return (
    <div className="min-w-0">
      <svg
        aria-label="Radiator surface balancing absorbed power and emitted thermal radiation"
        className="h-[292px] w-full min-w-0"
        role="img"
        viewBox="0 0 660 292"
      >
        <defs>
          <linearGradient id="thermal-radiator-face" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.26" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.4" />
          </linearGradient>
          <ToolArrowMarker id="thermal-absorbed-arrow" fill="var(--chart-4)" />
          <ToolArrowMarker id="thermal-emitted-arrow" fill="var(--chart-1)" />
        </defs>

        <ToolArrowLine
          fromX={92}
          fromY={centerY}
          toX={radiator.x - 16}
          toY={centerY}
          markerId="thermal-absorbed-arrow"
          fill="none"
          stroke="var(--chart-4)"
          strokeWidth="3.4"
        />

        <rect
          x={radiator.x}
          y={radiator.y}
          width={radiator.width}
          height={radiator.height}
          rx="6"
          fill="url(#thermal-radiator-face)"
          stroke="var(--foreground)"
          strokeWidth="2.6"
        />
        <line
          x1={radiator.x + 18}
          x2={radiator.x + 18}
          y1={radiator.y + 18}
          y2={radiator.y + radiator.height - 18}
          stroke="var(--border)"
          strokeDasharray="7 7"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <line
          x1={radiator.x + 39}
          x2={radiator.x + 39}
          y1={radiator.y + 18}
          y2={radiator.y + radiator.height - 18}
          stroke="var(--border)"
          strokeDasharray="7 7"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <line
          x1={radiator.x + 60}
          x2={radiator.x + 60}
          y1={radiator.y + 18}
          y2={radiator.y + radiator.height - 18}
          stroke="var(--border)"
          strokeDasharray="7 7"
          strokeLinecap="round"
          strokeWidth="2"
        />

        {[-68, 0, 68].map((offset) => {
          const startX = radiator.x + radiator.width + 16;
          const endX = 584;
          const startY = centerY + offset * 0.32;
          const endY = centerY + offset * 0.58;
          const path =
            offset === 0
              ? `M ${startX} ${centerY} L ${endX} ${centerY}`
              : `M ${startX} ${startY} C 464 ${centerY + offset * 0.65} 526 ${centerY + offset * 0.65} ${endX} ${endY}`;

          return (
            <path
              key={offset}
              d={path}
              fill="none"
              markerEnd="url(#thermal-emitted-arrow)"
              stroke="var(--chart-1)"
              strokeLinecap="butt"
              strokeWidth="3.4"
            />
          );
        })}

        <text
          x={(92 + radiator.x - 16) / 2}
          y={centerY - 62}
          textAnchor="middle"
          className="fill-muted-foreground text-[15px] font-semibold"
        >
          Absorbed Power
        </text>
        <text
          x={radiator.x + radiator.width / 2}
          y={radiator.y - 18}
          textAnchor="middle"
          className="fill-muted-foreground text-[15px] font-semibold"
        >
          Radiator Surface
        </text>
        <text
          x={(radiator.x + radiator.width + 16 + 584) / 2}
          y={centerY - 62}
          textAnchor="middle"
          className="fill-muted-foreground text-[15px] font-semibold"
        >
          Thermal Emission
        </text>
      </svg>
    </div>
  );
}
