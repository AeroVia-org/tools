import type { ReynoldsNumberResult } from "@packages/backend/tools/logic/reynolds-number";
import { ToolArrowMarker } from "../../components/tool-arrow";

export default function Visualization({ result, isInternal }: { result: ReynoldsNumberResult; isInternal: boolean }) {
  const lowerThreshold = isInternal ? 2300 : 300000;
  const upperThreshold = isInternal ? 4000 : 500000;
  const logMin = isInternal ? 2 : 3;
  const logMax = isInternal ? 6 : 8;
  const logRe = Math.log10(Math.max(result.reynoldsNumber, 1));
  const markerPercent = Math.min(100, Math.max(0, ((logRe - logMin) / (logMax - logMin)) * 100));
  const thresholdToBarX = (threshold: number) =>
    Math.min(284, Math.max(0, ((Math.log10(threshold) - logMin) / (logMax - logMin)) * 284));
  const lowerBoundaryX = thresholdToBarX(lowerThreshold);
  const upperBoundaryX = Math.max(lowerBoundaryX + 2, thresholdToBarX(upperThreshold));
  const laminarLabelX = lowerBoundaryX / 2;
  const transitionLabelX = (lowerBoundaryX + upperBoundaryX) / 2;
  const turbulentLabelX = upperBoundaryX + (284 - upperBoundaryX) / 2;
  const turbulent = result.flowRegime === "Turbulent";
  const transitional = result.flowRegime === "Transitional";
  const flowColor = transitional ? "var(--secondary)" : turbulent ? "var(--destructive)" : "var(--primary)";

  return (
    <svg
      viewBox="0 58 360 232"
      className="block aspect-[360/232] w-full"
      role="img"
      aria-label="Reynolds number flow-regime visualization"
    >
      <defs>
        <ToolArrowMarker id="flow-arrow" className="fill-foreground" />
        <clipPath id="reynolds-regime-bar">
          <rect x="0" y="0" width="284" height="10" rx="5" />
        </clipPath>
      </defs>

      {isInternal ? (
        <>
          <path d="M 42 88 H 332" className="stroke-border" strokeWidth="8" strokeLinecap="round" />
          <path d="M 42 212 H 332" className="stroke-border" strokeWidth="8" strokeLinecap="round" />
          {[0, 1, 2, 3].map((line) => {
            const y = 116 + line * 22;
            const d =
              turbulent || transitional
                ? `M 52 ${y} C 100 ${y - 24 + line * 8} 142 ${y + 22} 190 ${y} S 274 ${y - 18} 326 ${y}`
                : `M 52 ${y} H 326`;
            return (
              <path
                key={line}
                d={d}
                className="fill-none"
                markerEnd={line === 1 ? "url(#flow-arrow)" : undefined}
                style={{ stroke: flowColor }}
                strokeLinecap={line === 1 ? "butt" : "round"}
                strokeWidth="4"
              />
            );
          })}
        </>
      ) : (
        <>
          <path d="M 40 208 H 334" className="stroke-border" strokeWidth="6" strokeLinecap="round" />
          <path
            d="M 70 206 C 126 172 188 156 292 133"
            className="stroke-foreground fill-none"
            markerEnd="url(#flow-arrow)"
            strokeLinecap="butt"
            strokeWidth="5"
          />
          {[0, 1, 2, 3, 4].map((line) => {
            const y = 72 + line * 24;
            const d =
              turbulent || transitional
                ? `M 42 ${y} C 96 ${y - 8} 126 ${y + 18} 176 ${y + 4} S 268 ${y - 18} 326 ${y - 2}`
                : `M 42 ${y} C 112 ${y} 218 ${y - 4} 326 ${y - 8}`;
            return (
              <path
                key={line}
                d={d}
                className="fill-none"
                style={{ stroke: flowColor }}
                strokeLinecap="round"
                strokeWidth="3"
              />
            );
          })}
        </>
      )}

      {(turbulent || transitional) &&
        [0, 1, 2, 3].map((eddy) => (
          <path
            key={eddy}
            d={`M ${200 + eddy * 28} ${122 + (eddy % 2) * 30} C ${222 + eddy * 26} ${
              98 + (eddy % 2) * 38
            } ${238 + eddy * 22} ${154 + (eddy % 2) * 20} ${212 + eddy * 30} ${162 + (eddy % 2) * 18}`}
            className="fill-none"
            style={{ stroke: flowColor, opacity: 0.75 }}
            strokeWidth="2"
          />
        ))}

      <g transform="translate(48 250)">
        <g clipPath="url(#reynolds-regime-bar)">
          <rect x="0" y="0" width={lowerBoundaryX} height="10" className="fill-primary/45" />
          <rect
            x={lowerBoundaryX}
            y="0"
            width={upperBoundaryX - lowerBoundaryX}
            height="10"
            className="fill-secondary/55"
          />
          <rect x={upperBoundaryX} y="0" width={284 - upperBoundaryX} height="10" className="fill-destructive/45" />
        </g>
        <path d={`M ${lowerBoundaryX} 0 V 10 M ${upperBoundaryX} 0 V 10`} className="stroke-card" />
        <circle cx={(markerPercent / 100) * 284} cy="5" r="8" className="fill-foreground" />
        <text x={laminarLabelX} y="30" className="fill-muted-foreground text-[10px]" textAnchor="middle">
          laminar
        </text>
        <text x={transitionLabelX} y="30" className="fill-muted-foreground text-[10px]" textAnchor="middle">
          transition
        </text>
        <text x={turbulentLabelX} y="30" className="fill-muted-foreground text-[10px]" textAnchor="middle">
          turbulent
        </text>
      </g>
    </svg>
  );
}
