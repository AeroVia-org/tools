import type { OrbitalDragDecayEstimatorResult } from "@packages/backend/tools/logic/orbital-drag-decay-estimator";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const pointOnOrbit = (centerX: number, centerY: number, radius: number, angleDeg: number) => {
  const angle = angleDeg * (Math.PI / 180);
  return { x: centerX + Math.cos(angle) * radius, y: centerY + Math.sin(angle) * radius };
};

function Spacecraft({ x, y, rotation, scale = 1 }: { x: number; y: number; rotation: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`} aria-label="Spacecraft">
      <rect x="-14" y="-7" width="28" height="14" rx="3" className="fill-primary" />
      <rect x="-34" y="-5" width="17" height="10" rx="2" className="fill-muted-foreground/45" />
      <rect x="17" y="-5" width="17" height="10" rx="2" className="fill-muted-foreground/45" />
    </g>
  );
}

export default function OrbitalDragDecayEstimatorVisualization({
  result,
}: {
  result: OrbitalDragDecayEstimatorResult;
}) {
  const center = { x: 165, y: 130 };
  const earthRadius = 54;
  const initialOrbitRadius = 108;
  const visualDrop = clamp(result.decayRateMPerDay / 45, 14, 28);
  const startAngleDeg = -310;
  const endAngleDeg = -40;
  const decayPoints = Array.from({ length: 81 }, (_, index) => {
    const fraction = index / 80;
    const radius = initialOrbitRadius - visualDrop * fraction;
    const angle = startAngleDeg + (endAngleDeg - startAngleDeg) * fraction;
    return pointOnOrbit(center.x, center.y, radius, angle);
  });
  const decayPath = decayPoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(3)} ${point.y.toFixed(3)}`)
    .join(" ");
  const spacecraft = decayPoints.at(-1)!;
  const tangentAngleDeg = endAngleDeg + 90;
  const tangentAngle = tangentAngleDeg * (Math.PI / 180);
  const tangent = { x: Math.cos(tangentAngle), y: Math.sin(tangentAngle) };
  const detail = { x: 165, y: 145 };
  const velocityStart = { x: detail.x + tangent.x * 52, y: detail.y + tangent.y * 52 };
  const velocityEnd = { x: detail.x + tangent.x * 104, y: detail.y + tangent.y * 104 };
  const dragStart = { x: detail.x - tangent.x * 52, y: detail.y - tangent.y * 52 };
  const dragEnd = { x: detail.x - tangent.x * 104, y: detail.y - tangent.y * 104 };

  return (
    <div className="grid min-w-0 gap-4 min-[520px]:grid-cols-2">
      <svg
        aria-label="A nearly circular orbit following a gradual inward decay path under atmospheric drag"
        className="block aspect-[330/300] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 330 300"
      >
        <defs>
          <radialGradient id="orbital-drag-earth-fill" cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.62" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.18" />
          </radialGradient>
        </defs>

        <circle
          cx={center.x}
          cy={center.y}
          r={earthRadius}
          fill="url(#orbital-drag-earth-fill)"
          className="stroke-foreground"
          strokeWidth="2.5"
        />
        <circle
          cx={center.x}
          cy={center.y}
          r={initialOrbitRadius}
          className="stroke-muted-foreground/45 fill-none"
          strokeDasharray="6 8"
          strokeWidth="2"
        />
        <path d={decayPath} className="stroke-primary fill-none" strokeLinecap="round" strokeWidth="3.5" />
        <Spacecraft x={spacecraft.x} y={spacecraft.y} rotation={tangentAngleDeg} scale={0.7} />

        <line
          x1="54"
          x2="84"
          y1="278"
          y2="278"
          className="stroke-muted-foreground/45"
          strokeDasharray="5 5"
          strokeWidth="2"
        />
        <text x="92" y="283" className="fill-muted-foreground text-[14px]">
          Initial Orbit
        </text>
        <line x1="184" x2="214" y1="278" y2="278" className="stroke-primary" strokeWidth="3.5" />
        <text x="222" y="283" className="fill-primary text-[14px] font-semibold">
          Decay Path
        </text>
      </svg>

      <svg
        aria-label="Close-up of a spacecraft velocity vector opposed by atmospheric drag"
        className="block aspect-[330/300] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 330 300"
      >
        <defs>
          <ToolArrowMarker id="orbital-drag-vector-arrow" className="fill-secondary" />
          <ToolArrowMarker id="orbital-velocity-vector-arrow" className="fill-primary" />
        </defs>

        <Spacecraft x={detail.x} y={detail.y} rotation={tangentAngleDeg} scale={1.1} />
        <ToolArrowLine
          fromX={velocityStart.x}
          fromY={velocityStart.y}
          toX={velocityEnd.x}
          toY={velocityEnd.y}
          markerId="orbital-velocity-vector-arrow"
          className="stroke-primary fill-none"
          strokeWidth="3"
        />
        <text x={velocityEnd.x + 8} y={velocityEnd.y + 4} className="fill-primary text-[15px] font-semibold">
          Velocity
        </text>
        <ToolArrowLine
          fromX={dragStart.x}
          fromY={dragStart.y}
          toX={dragEnd.x}
          toY={dragEnd.y}
          markerId="orbital-drag-vector-arrow"
          className="stroke-secondary fill-none"
          strokeWidth="3"
        />
        <text x={dragEnd.x - 12} y={dragEnd.y - 10} className="fill-secondary text-[15px] font-semibold">
          Drag
        </text>
      </svg>
    </div>
  );
}
