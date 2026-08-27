import type { ReentryHeatingResult } from "@packages/backend/tools/logic/reentry-heating-corridor";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function ReentryHeatingVisualization({ result }: { result: ReentryHeatingResult }) {
  const heatingOpacity = clamp(result.heatingRateMwM2 / 20, 0.22, 0.72);
  const shockOffset = clamp(22 + result.noseRadiusM * 14, 26, 58);
  const bodyScale = clamp(0.82 + Math.sqrt(result.noseRadiusM) * 0.22, 0.82, 1.26);

  return (
    <div className="min-w-0">
      <svg
        aria-label="Blunt body reentering the atmosphere with a detached bow shock and heating concentrated at the nose"
        className="block aspect-[640/240] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 640 240"
      >
        <defs>
          <ToolArrowMarker id="reentry-velocity-arrow" className="fill-primary" />
          <radialGradient id="reentry-heat-glow" cx="48%" cy="50%" r="62%">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={heatingOpacity} />
            <stop offset="60%" stopColor="var(--chart-1)" stopOpacity={heatingOpacity * 0.28} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="reentry-atmosphere" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        <path d="M 0 148 C 154 138 334 152 640 98 V 240 H 0 Z" fill="url(#reentry-atmosphere)" />
        <ToolArrowLine
          fromX={76}
          fromY={46}
          toX={278}
          toY={112}
          markerId="reentry-velocity-arrow"
          className="stroke-primary fill-none"
          strokeWidth="4"
        />

        <g transform={`translate(350 128) rotate(18) scale(${bodyScale})`}>
          <ellipse cx="-36" cy="0" rx="68" ry="54" fill="url(#reentry-heat-glow)" />
          <path
            d={`M ${-shockOffset} -64 C ${shockOffset + 12} -48 ${shockOffset + 20} 48 ${-shockOffset} 64`}
            fill="none"
            stroke="var(--chart-1)"
            strokeLinecap="round"
            strokeWidth="3.2"
          />
          <path
            d="M -50 -34 L 20 -50 C 50 -26 50 26 20 50 L -50 34 C -64 22 -64 -22 -50 -34 Z"
            className="fill-background stroke-foreground"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <circle cx="-44" cy="0" r="7" fill="var(--chart-1)" />
        </g>

        <text x="506" y="210" className="fill-muted-foreground text-[17px]">
          Atmosphere
        </text>
      </svg>
    </div>
  );
}
