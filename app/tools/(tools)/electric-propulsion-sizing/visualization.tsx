import type { ElectricPropulsionSizingResult } from "@packages/backend/tools/logic/electric-propulsion-sizing";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function ElectricPropulsionVisualization({ result }: { result: ElectricPropulsionSizingResult }) {
  const jetPowerW = result.inputPowerW * result.efficiency;
  const plumeLength = clamp(104 + Math.sqrt(Math.max(jetPowerW, 0)) * 1.25, 112, 184);

  return (
    <div className="min-w-0">
      <svg
        aria-label="Electric power flowing from a solar array into an electric thruster and a high velocity exhaust plume"
        className="block aspect-[640/240] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 640 240"
      >
        <defs>
          <linearGradient id="electric-plume" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.52" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
          </linearGradient>
          <ToolArrowMarker id="electric-power-arrow" className="fill-primary" />
          <ToolArrowMarker id="electric-exhaust-arrow" className="fill-secondary" />
        </defs>

        <g aria-label="solar array">
          <rect
            x="62"
            y="72"
            width="110"
            height="90"
            rx="5"
            className="fill-background stroke-foreground"
            strokeWidth="2.5"
          />
          <path
            d="M 90 74 V 160 M 118 74 V 160 M 146 74 V 160 M 64 117 H 170"
            stroke="var(--chart-4)"
            strokeWidth="2"
          />
        </g>

        <ToolArrowLine
          fromX={190}
          fromY={117}
          toX={300}
          toY={117}
          markerId="electric-power-arrow"
          className="stroke-primary fill-none"
          strokeWidth="4"
        />
        <text x="245" y="190" className="fill-muted-foreground text-[17px]" textAnchor="middle">
          Electric Power
        </text>

        <g aria-label="electric thruster">
          <path
            d="M 330 78 L 438 98 V 136 L 330 156 Z"
            className="fill-background stroke-foreground"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <rect
            x="314"
            y="94"
            width="24"
            height="46"
            rx="5"
            className="fill-background stroke-border"
            strokeWidth="2"
          />
          <path d="M 358 92 V 142 M 386 96 V 138" className="stroke-secondary" strokeWidth="3" />
        </g>

        <path
          d={`M 438 96 C ${438 + plumeLength * 0.58} 72 ${438 + plumeLength} 88 ${438 + plumeLength} 117 C ${
            438 + plumeLength
          } 146 ${438 + plumeLength * 0.58} 162 438 138 Z`}
          fill="url(#electric-plume)"
        />
        <ToolArrowLine
          fromX={452}
          fromY={117}
          toX={424 + plumeLength}
          toY={117}
          markerId="electric-exhaust-arrow"
          className="stroke-secondary fill-none"
          strokeWidth="3"
        />
        <text
          x={(452 + 424 + plumeLength) / 2}
          y="190"
          className="fill-muted-foreground text-[17px]"
          textAnchor="middle"
        >
          Ion Exhaust
        </text>
      </svg>
    </div>
  );
}
