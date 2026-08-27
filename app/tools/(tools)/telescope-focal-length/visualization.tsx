import type { TelescopeFocalLengthResult } from "@packages/backend/tools/logic/telescope-focal-length";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function TelescopeFocalLengthVisualization({ result }: { result: TelescopeFocalLengthResult }) {
  const axisY = 126;
  const objectiveX = 160;
  const focusX = clamp(370 + Math.log2(result.barlowFactor) * 28, 338, 420);
  const eyepieceX = 486;
  const exitX = 574;
  const apertureHalf = clamp(result.apertureMm * 0.35, 38, 62);
  const exitRadius = clamp(result.exitPupilMm * 4.6, 6, 18);

  return (
    <div className="min-w-0">
      <svg
        viewBox="0 0 660 260"
        className="block aspect-[660/260] h-auto w-full min-w-0"
        role="img"
        aria-label="Equivalent telescope focal train from incoming light through the objective and eyepiece to the exit pupil"
      >
        <defs>
          <ToolArrowMarker id="telescope-ray" size="compact" className="fill-muted-foreground" />
          <linearGradient id="telescope-objective" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.12" />
            <stop offset="50%" stopColor="var(--chart-2)" stopOpacity="0.52" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        <line
          x1="52"
          x2="610"
          y1={axisY}
          y2={axisY}
          className="stroke-border"
          strokeDasharray="6 7"
          strokeWidth="1.7"
        />

        {[-0.7, 0, 0.7].map((fraction) => {
          const rayY = axisY + fraction * apertureHalf;
          return (
            <g key={fraction}>
              <line
                x1="106"
                x2={objectiveX - 10}
                y1={rayY}
                y2={rayY}
                className="stroke-muted-foreground"
                strokeOpacity={fraction === 0 ? 0.7 : 0.46}
                strokeWidth="2"
              />
              <ToolArrowLine
                fromX={52}
                fromY={rayY}
                toX={106}
                toY={rayY}
                markerId="telescope-ray"
                size="compact"
                className="stroke-muted-foreground"
                strokeOpacity={fraction === 0 ? 0.7 : 0.46}
                strokeWidth="2"
              />
            </g>
          );
        })}

        <path
          d={`M ${objectiveX} ${axisY - apertureHalf} C ${objectiveX - 16} ${axisY - apertureHalf * 0.48} ${
            objectiveX - 16
          } ${axisY + apertureHalf * 0.48} ${objectiveX} ${axisY + apertureHalf} C ${objectiveX + 16} ${
            axisY + apertureHalf * 0.48
          } ${objectiveX + 16} ${axisY - apertureHalf * 0.48} ${objectiveX} ${axisY - apertureHalf} Z`}
          fill="url(#telescope-objective)"
          className="stroke-foreground"
          strokeWidth="2.7"
        />

        <path
          d={`M ${objectiveX} ${axisY - apertureHalf * 0.7} L ${focusX} ${axisY} L ${eyepieceX - 24} ${axisY + 27}`}
          className="stroke-primary fill-none"
          strokeLinejoin="round"
          strokeWidth="2.7"
        />
        <path
          d={`M ${objectiveX} ${axisY + apertureHalf * 0.7} L ${focusX} ${axisY} L ${eyepieceX - 24} ${axisY - 27}`}
          className="stroke-primary fill-none"
          strokeLinejoin="round"
          strokeWidth="2.7"
        />
        <line x1={focusX} x2={focusX} y1={axisY - 23} y2={axisY + 23} className="stroke-secondary" strokeWidth="3" />
        <path
          d={`M ${eyepieceX + 24} ${axisY - 27} L ${exitX} ${axisY - exitRadius} M ${eyepieceX + 24} ${
            axisY + 27
          } L ${exitX} ${axisY + exitRadius}`}
          className="stroke-primary fill-none"
          strokeWidth="2.2"
        />
        <rect
          x={eyepieceX - 24}
          y={axisY - 43}
          width="48"
          height="86"
          rx="11"
          className="fill-background stroke-foreground"
          strokeWidth="2.7"
        />
        <line x1={eyepieceX} x2={eyepieceX} y1={axisY - 34} y2={axisY + 34} className="stroke-border" strokeWidth="2" />
        <circle cx={exitX} cy={axisY} r={exitRadius} className="fill-secondary/10 stroke-secondary" strokeWidth="2.5" />

        <g className="fill-muted-foreground text-[13px]">
          <text x={objectiveX} y="224" textAnchor="middle">
            Objective
          </text>
          <text x={focusX} y="224" textAnchor="middle">
            Focal plane
          </text>
          <text x={eyepieceX} y="224" textAnchor="middle">
            Eyepiece
          </text>
          <text x={exitX} y="224" textAnchor="middle">
            Exit pupil
          </text>
        </g>
      </svg>
    </div>
  );
}
