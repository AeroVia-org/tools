import type { WindComponentsResult } from "@packages/backend/tools/logic/wind-components";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function WindComponentsVisualization({ result }: { result: WindComponentsResult }) {
  const center = { x: 330, y: 148 };
  const runwayTop = 32;
  const runwayBottom = 264;
  const angleRad = (result.relativeWindAngleDeg * Math.PI) / 180;
  const windLength = 166;
  const windSource = {
    x: center.x + Math.sin(angleRad) * windLength,
    y: center.y - Math.cos(angleRad) * windLength,
  };
  const headwindMagnitude = Math.abs(result.headwindComponentKt);
  const crosswindMagnitude = Math.abs(result.crosswindComponentKt);
  const windScale = Math.max(result.windSpeedKt, 1);
  const headwindLength = clamp((headwindMagnitude / windScale) * 112, 18, 112);
  const crosswindLength = clamp((crosswindMagnitude / windScale) * 112, 0, 112);
  const headwindEndY =
    result.headwindComponentKt >= 0 ? center.y + headwindLength : center.y - Math.max(headwindLength, 16);
  const crosswindEndX = result.crosswindComponentKt >= 0 ? center.x - crosswindLength : center.x + crosswindLength;
  const headwindLabel = result.headwindComponentKt >= 0 ? "headwind" : "tailwind";
  const crosswindLabel =
    result.crosswindDirection === "none"
      ? "no crosswind"
      : result.crosswindDirection === "from-right"
        ? "from right"
        : "from left";

  return (
    <svg
      aria-label="Runway wind vector resolved into headwind and crosswind components"
      className="block aspect-[660/292] h-auto w-full max-w-full min-w-0"
      role="img"
      viewBox="0 0 660 292"
    >
      <defs>
        <ToolArrowMarker id="wind-vector-arrow" className="fill-primary" />
        <ToolArrowMarker id="wind-component-arrow" fill="var(--chart-1)" />
        <ToolArrowMarker id="crosswind-component-arrow" fill="var(--chart-2)" />
      </defs>

      <path
        d={`M ${center.x - 46} ${runwayTop} L ${center.x + 46} ${runwayTop} L ${center.x + 46} ${runwayBottom} L ${
          center.x - 46
        } ${runwayBottom} Z`}
        className="fill-card stroke-border"
        strokeWidth="2"
      />
      <line
        x1={center.x}
        x2={center.x}
        y1={runwayTop + 16}
        y2={runwayBottom - 16}
        className="stroke-border"
        strokeDasharray="12 10"
        strokeLinecap="round"
        strokeWidth="2.6"
      />
      <text x={center.x - 32} y={runwayTop + 30} className="fill-muted-foreground text-[16px]">
        runway
      </text>

      <ToolArrowLine
        fromX={windSource.x}
        fromY={windSource.y}
        toX={center.x}
        toY={center.y}
        markerId="wind-vector-arrow"
        className="stroke-primary"
        strokeWidth="3.4"
      />
      <ToolArrowLine
        fromX={center.x}
        fromY={center.y}
        toX={center.x}
        toY={headwindEndY}
        markerId="wind-component-arrow"
        stroke="var(--chart-1)"
        strokeWidth="3"
      />
      {crosswindMagnitude > 0.05 && (
        <ToolArrowLine
          fromX={center.x}
          fromY={center.y}
          toX={crosswindEndX}
          toY={center.y}
          markerId="crosswind-component-arrow"
          stroke="var(--chart-2)"
          strokeWidth="3"
        />
      )}

      <circle cx={center.x} cy={center.y} r="7" className="fill-background stroke-foreground" strokeWidth="2.4" />
      <text x={windSource.x - 38} y={windSource.y - 12} className="fill-muted-foreground text-[16px]">
        wind from
      </text>
      <text
        x={center.x + 48}
        y={result.headwindComponentKt >= 0 ? center.y + 72 : center.y - 58}
        className="fill-muted-foreground text-[16px]"
      >
        {headwindLabel}
      </text>
      <text
        x={crosswindEndX + (result.crosswindComponentKt >= 0 ? -80 : 12)}
        y={center.y - 14}
        className="fill-muted-foreground text-[16px]"
      >
        {crosswindLabel}
      </text>
    </svg>
  );
}
