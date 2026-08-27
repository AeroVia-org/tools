import { Plane } from "lucide-react";

import type { AircraftTrackingResult } from "@packages/backend/tools/logic/aircraft-tracking-rate";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const DEG_TO_RAD = Math.PI / 180;

export default function AircraftTrackingVisualization({ result }: { result: AircraftTrackingResult }) {
  const observer = { x: 142, y: 232 };
  const target = { x: 500, y: 82 };
  const lineOfSightAngle = Math.atan2(target.y - observer.y, target.x - observer.x);
  const velocityAngle = lineOfSightAngle + result.crossingAngleDeg * DEG_TO_RAD;
  const previousTarget = {
    x: target.x - Math.cos(velocityAngle) * 68,
    y: target.y - Math.sin(velocityAngle) * 68,
  };
  const motionEnd = {
    x: target.x + Math.cos(velocityAngle) * 64,
    y: target.y + Math.sin(velocityAngle) * 64,
  };
  const motionArrowStart = {
    x: target.x + Math.cos(velocityAngle) * 30,
    y: target.y + Math.sin(velocityAngle) * 30,
  };
  const previousLosAngle = Math.atan2(previousTarget.y - observer.y, previousTarget.x - observer.x);
  const arcRadius = 66;
  const arcStart = {
    x: observer.x + Math.cos(previousLosAngle) * arcRadius,
    y: observer.y + Math.sin(previousLosAngle) * arcRadius,
  };
  const arcEnd = {
    x: observer.x + Math.cos(lineOfSightAngle) * arcRadius,
    y: observer.y + Math.sin(lineOfSightAngle) * arcRadius,
  };
  const cross =
    (previousTarget.x - observer.x) * (target.y - observer.y) -
    (previousTarget.y - observer.y) * (target.x - observer.x);
  const sweepFlag = cross >= 0 ? 1 : 0;

  return (
    <div className="min-w-0">
      <svg
        aria-label="Tracking pedestal sweeping between two aircraft sightlines as the target crosses the field of view"
        className="block aspect-[660/320] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 660 320"
      >
        <defs>
          <ToolArrowMarker id="tracking-motion-arrow" className="fill-secondary" />
        </defs>

        <line
          x1={observer.x}
          x2={previousTarget.x}
          y1={observer.y}
          y2={previousTarget.y}
          className="stroke-muted-foreground/45"
          strokeDasharray="5 7"
          strokeWidth="2"
        />
        <line
          x1={observer.x}
          x2={target.x}
          y1={observer.y}
          y2={target.y}
          className="stroke-primary"
          strokeDasharray="7 7"
          strokeWidth="2.5"
        />
        <path
          d={`M ${arcStart.x} ${arcStart.y} A ${arcRadius} ${arcRadius} 0 0 ${sweepFlag} ${arcEnd.x} ${arcEnd.y}`}
          className="stroke-primary fill-none"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <path
          d={`M ${previousTarget.x} ${previousTarget.y} L ${motionEnd.x} ${motionEnd.y}`}
          className="stroke-secondary/35 fill-none"
          strokeDasharray="5 6"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <ToolArrowLine
          fromX={motionArrowStart.x}
          fromY={motionArrowStart.y}
          toX={motionEnd.x}
          toY={motionEnd.y}
          markerId="tracking-motion-arrow"
          className="stroke-secondary fill-none"
          strokeWidth="3"
        />
        <g aria-label="Tracking pedestal" transform={`translate(${observer.x} ${observer.y})`}>
          <path d="M -30 20 H 30 L 20 4 H -20 Z" className="fill-background stroke-foreground" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="11" className="fill-background stroke-foreground" strokeWidth="2.5" />
          <g transform={`rotate(${(lineOfSightAngle * 180) / Math.PI})`}>
            <rect
              x="0"
              y="-9"
              width="42"
              height="18"
              rx="7"
              className="fill-background stroke-foreground"
              strokeWidth="2.5"
            />
            <circle cx="38" cy="0" r="5" className="fill-primary" />
          </g>
        </g>

        <circle cx={previousTarget.x} cy={previousTarget.y} r="6" className="fill-chart-4/30" />
        <Plane
          aria-label="Aircraft target"
          x={target.x - 29}
          y={target.y - 29}
          width="58"
          height="58"
          color="var(--chart-4)"
          fill="var(--chart-4)"
          fillOpacity="0.16"
          strokeWidth="1.8"
          transform={`rotate(${(velocityAngle * 180) / Math.PI + 45} ${target.x} ${target.y})`}
        />
      </svg>
    </div>
  );
}
