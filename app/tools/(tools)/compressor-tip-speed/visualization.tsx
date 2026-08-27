import type { CompressorTipSpeedResult } from "@packages/backend/tools/logic/compressor-tip-speed";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

export default function CompressorTipSpeedVisualization({ result }: { result: CompressorTipSpeedResult }) {
  const center = { x: 310, y: 146 };
  const rotorRadius = 108;

  return (
    <div className="min-w-0">
      <svg
        aria-label="Compressor rotor with a tangential blade-tip velocity compared with local sound speed"
        className="block aspect-[660/300] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 660 300"
      >
        <defs>
          <ToolArrowMarker id="compressor-rotation-arrow" className="fill-secondary" />
          <ToolArrowMarker id="compressor-tip-vector" className="fill-primary" />
        </defs>

        <circle
          cx={center.x}
          cy={center.y}
          r={rotorRadius}
          className="fill-background stroke-foreground"
          strokeWidth="3"
        />
        <circle cx={center.x} cy={center.y} r="30" className="fill-background stroke-border" strokeWidth="3" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <path
            key={angle}
            d={`M ${center.x} ${center.y - 34} C ${center.x + 12} ${center.y - 60} ${center.x + 18} ${center.y - 86} ${center.x} ${center.y - rotorRadius}`}
            className="stroke-foreground fill-none"
            strokeLinecap="round"
            strokeWidth="3"
            transform={`rotate(${angle} ${center.x} ${center.y})`}
          />
        ))}
        <path
          d="M 202 146 A 108 108 0 0 1 283.9 41.2"
          className="stroke-secondary fill-none"
          markerEnd="url(#compressor-rotation-arrow)"
          strokeLinecap="butt"
          strokeWidth="4"
        />
        <ToolArrowLine
          fromX={310}
          fromY={38}
          toX={492}
          toY={38}
          markerId="compressor-tip-vector"
          className="stroke-primary fill-none"
          strokeWidth="4"
        />
        <circle cx="310" cy="38" r="7" className="fill-primary stroke-background" strokeWidth="2" />
        <text x="402" y="24" className="fill-primary text-[14px] font-semibold" textAnchor="middle">
          {format(result.tipSpeedMps)} m/s · M {format(result.tipMach, 2)}
        </text>
      </svg>
    </div>
  );
}
