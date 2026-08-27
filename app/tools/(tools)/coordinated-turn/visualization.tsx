import type { CoordinatedTurnResult } from "@packages/backend/tools/logic/coordinated-turn";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

export default function Visualization({ result }: { result: CoordinatedTurnResult }) {
  const center = { x: 350, y: 174 };
  const bank = Math.min(result.bankAngleDeg, 74);
  const bankRad = (bank * Math.PI) / 180;
  const liftLength = 112;
  const liftTip = {
    x: center.x - Math.sin(bankRad) * liftLength,
    y: center.y - Math.cos(bankRad) * liftLength,
  };
  const bankArcEnd = {
    x: center.x - Math.sin(bankRad) * 42,
    y: center.y - Math.cos(bankRad) * 42,
  };

  return (
    <div className="min-w-0">
      <svg
        viewBox="0 0 660 300"
        className="block aspect-[660/300] h-auto w-full min-w-0"
        role="img"
        aria-label="Rear view of a banked aircraft with lift tilted toward the turn"
      >
        <defs>
          <ToolArrowMarker id="coordinated-lift" className="fill-primary" />
          <ToolArrowMarker id="coordinated-turn" className="fill-secondary" />
          <linearGradient id="coordinated-aircraft" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" />
            <stop offset="100%" stopColor="var(--chart-2)" />
          </linearGradient>
        </defs>

        <line
          x1={center.x}
          x2={center.x}
          y1="40"
          y2="234"
          className="stroke-border"
          strokeDasharray="6 7"
          strokeWidth="2"
        />

        <ToolArrowLine
          fromX={center.x}
          fromY={center.y}
          toX={liftTip.x}
          toY={liftTip.y}
          markerId="coordinated-lift"
          className="stroke-primary"
          strokeWidth="5"
        />
        <path
          d={`M ${center.x} ${center.y - 42} A 42 42 0 0 0 ${bankArcEnd.x} ${bankArcEnd.y}`}
          className="stroke-secondary fill-none"
          strokeWidth="2.5"
        />

        <g transform={`rotate(${-bank} ${center.x} ${center.y})`} aria-label="banked aircraft">
          <path
            d={`M ${center.x - 104} ${center.y + 4} C ${center.x - 67} ${center.y - 5} ${center.x - 25} ${
              center.y - 8
            } ${center.x} ${center.y - 4} C ${center.x + 25} ${center.y - 8} ${center.x + 67} ${
              center.y - 5
            } ${center.x + 104} ${center.y + 4} C ${center.x + 65} ${center.y + 14} ${center.x + 25} ${
              center.y + 12
            } ${center.x} ${center.y + 9} C ${center.x - 25} ${center.y + 12} ${center.x - 65} ${
              center.y + 14
            } ${center.x - 104} ${center.y + 4} Z`}
            fill="url(#coordinated-aircraft)"
          />
          <ellipse
            cx={center.x}
            cy={center.y + 2}
            rx="14"
            ry="28"
            className="fill-background stroke-foreground"
            strokeWidth="3"
          />
          <path
            d={`M ${center.x} ${center.y - 25} L ${center.x - 12} ${center.y - 46} L ${center.x + 12} ${
              center.y - 46
            } Z`}
            className="fill-primary"
          />
        </g>

        <text
          x={liftTip.x - 14}
          y={liftTip.y - 13}
          textAnchor="middle"
          className="fill-primary text-[14px] font-semibold"
        >
          Lift
        </text>
        <text x={center.x + 13} y={center.y - 56} className="fill-secondary text-[14px] font-semibold">
          {result.bankAngleDeg.toFixed(1)}°
        </text>

        <path
          d="M 444 252 C 386 278 274 278 220 252"
          className="stroke-secondary fill-none"
          markerEnd="url(#coordinated-turn)"
          strokeLinecap="butt"
          strokeWidth="4"
        />
        <text x="332" y="288" textAnchor="middle" className="fill-muted-foreground text-[13px]">
          Inward turn
        </text>
      </svg>
    </div>
  );
}
