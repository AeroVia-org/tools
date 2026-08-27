import type { SphereOfInfluenceResult } from "@packages/backend/tools/logic/sphere-of-influence";

export default function SphereOfInfluenceVisualization({ result }: { result: SphereOfInfluenceResult }) {
  const primary = { x: 112, y: 82 };
  const body = { x: 510, y: 82 };
  const detail = { x: 380, y: 202 };
  const detailRadius = 68;
  const massScale = Math.max(9, Math.min(20, 9 + Math.log10(result.massRatio * 1e7 + 1) * 4));

  return (
    <div className="min-w-0">
      <svg
        viewBox="0 0 660 310"
        className="block aspect-[660/310] h-auto w-full min-w-0"
        role="img"
        aria-label="Primary-centered orbit with the secondary body's sphere of influence enlarged below"
      >
        <defs>
          <radialGradient id="soi-primary" cx="42%" cy="36%" r="68%">
            <stop offset="0%" stopColor="var(--chart-4)" stopOpacity="0.74" />
            <stop offset="100%" stopColor="var(--chart-4)" stopOpacity="0.18" />
          </radialGradient>
          <radialGradient id="soi-body" cx="38%" cy="34%" r="70%">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.76" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.28" />
          </radialGradient>
        </defs>

        <path
          d={`M ${primary.x + 35} ${primary.y + 26} C 250 -2 406 0 ${body.x} ${body.y}`}
          className="stroke-border fill-none"
          strokeWidth="2.5"
        />
        <circle
          cx={primary.x}
          cy={primary.y}
          r="32"
          fill="url(#soi-primary)"
          className="stroke-foreground"
          strokeWidth="2"
        />
        <circle cx={body.x} cy={body.y} r="8" fill="url(#soi-body)" className="stroke-foreground" strokeWidth="2" />
        <circle
          cx={body.x}
          cy={body.y}
          r="15"
          className="stroke-secondary fill-none"
          strokeDasharray="4 4"
          strokeWidth="2"
        />

        <path
          d={`M ${body.x - 12} ${body.y + 12} L ${detail.x - detailRadius * 0.62} ${detail.y - detailRadius * 0.72} M ${
            body.x + 12
          } ${body.y + 12} L ${detail.x + detailRadius * 0.62} ${detail.y - detailRadius * 0.72}`}
          className="stroke-border fill-none"
          strokeWidth="1.7"
        />

        <circle
          cx={detail.x}
          cy={detail.y}
          r={detailRadius}
          className="fill-primary/5 stroke-secondary"
          strokeDasharray="7 7"
          strokeWidth="3"
        />
        <circle
          cx={detail.x}
          cy={detail.y}
          r={massScale}
          fill="url(#soi-body)"
          className="stroke-foreground"
          strokeWidth="2.5"
        />
        <line
          x1={detail.x}
          x2={detail.x + detailRadius}
          y1={detail.y}
          y2={detail.y}
          className="stroke-secondary"
          strokeWidth="2.5"
        />
        <circle cx={detail.x + detailRadius} cy={detail.y} r="4" className="fill-secondary" />

        <g transform="translate(151 290)" aria-label="legend">
          <line x1="0" x2="32" y1="0" y2="0" className="stroke-border" strokeWidth="3" />
          <text x="43" y="5" className="fill-muted-foreground text-[12px]">
            Primary-centered orbit
          </text>
          <circle
            cx="238"
            cy="0"
            r="8"
            className="fill-primary/5 stroke-secondary"
            strokeDasharray="4 4"
            strokeWidth="2"
          />
          <text x="257" y="5" className="fill-muted-foreground text-[12px]">
            SOI enlarged below
          </text>
        </g>
      </svg>
    </div>
  );
}
