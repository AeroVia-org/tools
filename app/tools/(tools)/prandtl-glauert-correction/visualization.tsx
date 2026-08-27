import type { PrandtlGlauertCorrectionResult } from "@packages/backend/tools/logic/prandtl-glauert-correction";
import { ToolArrowMarker } from "../../components/tool-arrow";

export default function PrandtlGlauertVisualization({ result }: { result: PrandtlGlauertCorrectionResult }) {
  const amplification = Math.min(2.5, result.amplificationFactor);
  const referenceUpper = 134;
  const referenceLower = 185;
  const correctedUpper = referenceUpper - (amplification - 1) * 31;
  const correctedLower = referenceLower + (amplification - 1) * 24;

  return (
    <div className="min-w-0">
      <svg
        viewBox="0 0 660 300"
        className="block aspect-[660/300] h-auto w-full min-w-0"
        role="img"
        aria-label="Cambered airfoil with incompressible and Prandtl-Glauert-corrected disturbance contours"
      >
        <defs>
          <ToolArrowMarker id="pg-flow" size="compact" className="fill-muted-foreground" />
          <linearGradient id="pg-airfoil" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--foreground)" stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {[104, 159, 214].map((y) => (
          <path
            key={y}
            d={`M 64 ${y} H 120`}
            className="stroke-muted-foreground fill-none"
            markerEnd="url(#pg-flow)"
            strokeLinecap="butt"
            strokeOpacity="0.65"
            strokeWidth="2"
          />
        ))}

        <path
          d={`M 130 ${referenceUpper} C 232 101 414 106 540 151 M 130 ${referenceLower} C 248 204 425 198 540 151`}
          className="stroke-muted-foreground fill-none"
          strokeDasharray="6 7"
          strokeWidth="2"
        />
        <path
          d={`M 130 ${correctedUpper} C 228 ${correctedUpper - 33} 414 ${correctedUpper - 24} 540 151 M 130 ${
            correctedLower
          } C 248 ${correctedLower + 17} 425 ${correctedLower + 6} 540 151`}
          className="stroke-secondary fill-none"
          strokeWidth="3"
        />

        <path
          d="M 130 159 C 195 112 372 116 540 151 C 423 179 236 187 130 159 Z"
          fill="url(#pg-airfoil)"
          className="stroke-foreground"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <path d="M 134 159 C 248 151 406 149 536 151" className="stroke-border fill-none" strokeWidth="1.5" />

        <g transform="translate(150 266)" aria-label="legend">
          <line
            x1="0"
            x2="34"
            y1="0"
            y2="0"
            className="stroke-muted-foreground"
            strokeDasharray="6 6"
            strokeWidth="2"
          />
          <text x="45" y="5" className="fill-muted-foreground text-[12px]">
            Incompressible
          </text>
          <line x1="190" x2="224" y1="0" y2="0" className="stroke-secondary" strokeWidth="3" />
          <text x="235" y="5" className="fill-muted-foreground text-[12px]">
            Corrected ×{result.amplificationFactor.toFixed(2)}
          </text>
        </g>
      </svg>
    </div>
  );
}
