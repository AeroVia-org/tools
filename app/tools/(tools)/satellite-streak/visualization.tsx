import type { SatelliteStreakResult } from "@packages/backend/tools/logic/satellite-streak";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

export default function SatelliteStreakVisualization({ result }: { result: SatelliteStreakResult }) {
  const startX = 88;
  const usableWidth = 474;
  const largest = Math.max(result.streakLengthPixels, result.maxStreakPixels);
  const actualWidth = Math.max(10, (result.streakLengthPixels / largest) * usableWidth);
  const limitWidth = Math.max(10, (result.maxStreakPixels / largest) * usableWidth);
  const overLimit = result.streakLengthPixels > result.maxStreakPixels;
  const gridX = Array.from({ length: 24 }, (_, index) => startX + index * (usableWidth / 23));
  const gridY = [92, 116, 140, 164, 188, 212];

  return (
    <div className="min-w-0">
      <svg
        viewBox="0 0 660 260"
        className="block aspect-[660/260] h-auto w-full min-w-0"
        role="img"
        aria-label="Satellite trail crossing a pixel grid compared with the requested streak limit"
      >
        <defs>
          <ToolArrowMarker id="streak-motion-arrow" size="compact" className="fill-muted-foreground" />
          <linearGradient id="streak-glow" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.2" />
            <stop offset="35%" stopColor="var(--chart-1)" />
            <stop offset="100%" stopColor="var(--chart-2)" />
          </linearGradient>
          <filter id="streak-soft-glow" x="-20%" y="-80%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        <rect x="64" y="68" width="522" height="168" rx="18" className="stroke-border fill-none" strokeWidth="2.5" />
        {gridX.map((x) => (
          <line key={x} x1={x} x2={x} y1="68" y2="236" className="stroke-border" strokeOpacity="0.55" strokeWidth="1" />
        ))}
        {gridY.map((y) => (
          <line key={y} x1="64" x2="586" y1={y} y2={y} className="stroke-border" strokeOpacity="0.55" strokeWidth="1" />
        ))}

        <line
          x1={startX}
          x2={startX + actualWidth}
          y1="151"
          y2="151"
          stroke="url(#streak-glow)"
          strokeOpacity="0.48"
          strokeWidth="18"
          filter="url(#streak-soft-glow)"
        />
        <line
          x1={startX}
          x2={startX + actualWidth}
          y1="151"
          y2="151"
          className="stroke-primary"
          strokeLinecap="round"
          strokeWidth="7"
        />
        <circle cx={startX} cy="151" r="7" className="fill-foreground stroke-background" strokeWidth="3" />
        <circle cx={startX + actualWidth} cy="151" r="7" className="fill-primary stroke-background" strokeWidth="3" />

        <line
          x1={startX + limitWidth}
          x2={startX + limitWidth}
          y1="96"
          y2="220"
          className={overLimit ? "stroke-destructive" : "stroke-secondary"}
          strokeDasharray="5 5"
          strokeWidth="2.5"
        />
        <text
          x={Math.min(535, startX + limitWidth + 10)}
          y="101"
          className={`${overLimit ? "fill-destructive" : "fill-secondary"} text-[13px] font-semibold`}
        >
          {format(result.maxStreakPixels, 0)} px limit
        </text>

        <ToolArrowLine
          fromX={startX}
          fromY={48}
          toX={startX + Math.min(actualWidth, 180)}
          toY={48}
          markerId="streak-motion-arrow"
          className="stroke-muted-foreground"
          strokeWidth="2.5"
        />
        <text
          x={startX + Math.min(actualWidth, 180) / 2}
          y="31"
          textAnchor="middle"
          className="fill-muted-foreground text-[13px]"
        >
          Motion · {format(result.exposureSeconds, 2)} s
        </text>
      </svg>
    </div>
  );
}
