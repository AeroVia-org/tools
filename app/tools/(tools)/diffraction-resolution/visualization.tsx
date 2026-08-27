import type { DiffractionResolutionCalculatorResult } from "@packages/backend/tools/logic/diffraction-resolution";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

export default function DiffractionResolutionCalculatorVisualization({
  result,
}: {
  result: DiffractionResolutionCalculatorResult;
}) {
  const sourceAX = 270;
  const sourceBX = 370;
  const sourceY = 168;
  const firstDarkRingRadius = sourceBX - sourceAX;
  const patternRadius = firstDarkRingRadius * 1.52;
  const dimensionY = 302;

  return (
    <div className="min-w-0">
      <svg
        className="aspect-[17/9] h-auto w-full max-w-full min-w-0"
        viewBox="0 0 680 360"
        role="img"
        aria-label={`Two diffraction-limited point images at the Rayleigh separation of ${format(result.linearResolutionM, 2)} meters`}
      >
        <defs>
          <radialGradient id="diffraction-source-a">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.95" />
            <stop offset="18%" stopColor="var(--chart-1)" stopOpacity="0.7" />
            <stop offset="46%" stopColor="var(--chart-1)" stopOpacity="0.18" />
            <stop offset="64%" stopColor="var(--chart-1)" stopOpacity="0.02" />
            <stop offset="66%" stopColor="var(--chart-1)" stopOpacity="0" />
            <stop offset="74%" stopColor="var(--chart-1)" stopOpacity="0.1" />
            <stop offset="88%" stopColor="var(--chart-1)" stopOpacity="0.02" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="diffraction-source-b">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.95" />
            <stop offset="18%" stopColor="var(--chart-2)" stopOpacity="0.7" />
            <stop offset="46%" stopColor="var(--chart-2)" stopOpacity="0.18" />
            <stop offset="64%" stopColor="var(--chart-2)" stopOpacity="0.02" />
            <stop offset="66%" stopColor="var(--chart-2)" stopOpacity="0" />
            <stop offset="74%" stopColor="var(--chart-2)" stopOpacity="0.1" />
            <stop offset="88%" stopColor="var(--chart-2)" stopOpacity="0.02" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0" />
          </radialGradient>
          <ToolArrowMarker id="diffraction-dimension-arrow" size="compact" className="fill-foreground" />
        </defs>

        <circle cx={sourceAX} cy={sourceY} r={patternRadius} fill="url(#diffraction-source-a)" />
        <circle cx={sourceBX} cy={sourceY} r={patternRadius} fill="url(#diffraction-source-b)" />

        <circle
          cx={sourceAX}
          cy={sourceY}
          r={firstDarkRingRadius}
          fill="none"
          stroke="var(--chart-1)"
          strokeDasharray="7 7"
          strokeOpacity="0.7"
          strokeWidth="2"
        />
        <circle
          cx={sourceBX}
          cy={sourceY}
          r={firstDarkRingRadius}
          fill="none"
          stroke="var(--chart-2)"
          strokeDasharray="7 7"
          strokeOpacity="0.45"
          strokeWidth="2"
        />

        <circle cx={sourceAX} cy={sourceY} r="7" fill="var(--chart-1)" className="stroke-background" strokeWidth="3" />
        <circle cx={sourceBX} cy={sourceY} r="7" fill="var(--chart-2)" className="stroke-background" strokeWidth="3" />

        <text
          x={sourceAX - 18}
          y="42"
          textAnchor="end"
          fill="var(--chart-1)"
          className="text-[22px] font-semibold sm:text-[14px]"
        >
          Point image A
        </text>
        <text x={sourceBX + 18} y="42" fill="var(--chart-2)" className="text-[22px] font-semibold sm:text-[14px]">
          Point image B
        </text>

        <path
          d={`M 158 78 H ${sourceAX} V ${sourceY - firstDarkRingRadius}`}
          className="stroke-muted-foreground fill-none"
        />
        <text x="152" y="72" textAnchor="end" className="fill-muted-foreground text-[20px] sm:text-[13px]">
          first dark ring
        </text>

        <line
          x1={sourceAX}
          y1={sourceY + 14}
          x2={sourceAX}
          y2={dimensionY - 12}
          className="stroke-border"
          strokeDasharray="5 6"
        />
        <line
          x1={sourceBX}
          y1={sourceY + 14}
          x2={sourceBX}
          y2={dimensionY - 12}
          className="stroke-border"
          strokeDasharray="5 6"
        />
        <ToolArrowLine
          fromX={sourceAX}
          fromY={dimensionY}
          toX={sourceBX}
          toY={dimensionY}
          markerId="diffraction-dimension-arrow"
          startMarkerId="diffraction-dimension-arrow"
          size="compact"
          className="stroke-foreground"
          strokeWidth="2"
        />
        <text
          x={(sourceAX + sourceBX) / 2}
          y={dimensionY + 34}
          textAnchor="middle"
          className="fill-foreground text-[22px] font-semibold sm:text-[15px]"
        >
          sᵣ = {format(result.linearResolutionM, 2)} m at {format(result.rangeKm, 0)} km
        </text>
      </svg>
    </div>
  );
}
