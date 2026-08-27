import type { PhasingManeuverCalculatorResult } from "@packages/backend/tools/logic/phasing-maneuver";

const polar = (cx: number, cy: number, radius: number, degrees: number) => {
  const radians = (degrees * Math.PI) / 180;
  return { x: cx + radius * Math.cos(radians), y: cy - radius * Math.sin(radians) };
};

export default function PhasingManeuverCalculatorVisualization({
  result,
}: {
  result: PhasingManeuverCalculatorResult;
}) {
  const center = { x: 300, y: 143 };
  const circularRadius = 100;
  const phase = Math.max(-150, Math.min(150, result.desiredPhaseChangeDeg));
  const target = polar(center.x, center.y, circularRadius, phase);
  const burn = polar(center.x, center.y, circularRadius, 0);
  const higher = result.phasingSemiMajorAxisKm >= result.circularOrbitRadiusKm;
  const ratio = result.phasingSemiMajorAxisKm / result.circularOrbitRadiusKm;
  const semiMajor = Math.max(68, Math.min(142, circularRadius * ratio));
  const eccentricity = Math.max(0, Math.abs(1 / ratio - 1));
  const semiMinor = semiMajor * Math.sqrt(Math.max(0.15, 1 - eccentricity * eccentricity));
  const ellipseCenterX = center.x + (higher ? -1 : 1) * semiMajor * eccentricity;
  const phaseArcRadius = 43;
  const phaseArcEnd = polar(center.x, center.y, phaseArcRadius, phase);

  return (
    <div className="min-w-0">
      <svg
        viewBox="0 0 660 310"
        className="block aspect-[660/310] h-auto w-full min-w-0"
        role="img"
        aria-label="Circular orbit and one-revolution phasing orbit with a shared two-burn point"
      >
        <defs>
          <radialGradient id="phasing-body" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.72" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.3" />
          </radialGradient>
        </defs>

        <circle cx={center.x} cy={center.y} r={circularRadius} className="stroke-border fill-none" strokeWidth="2.5" />
        <ellipse
          cx={ellipseCenterX}
          cy={center.y}
          rx={semiMajor}
          ry={semiMinor}
          className="stroke-secondary fill-none"
          strokeWidth="4"
        />

        <line
          x1={center.x}
          x2={target.x}
          y1={center.y}
          y2={target.y}
          className="stroke-primary"
          strokeDasharray="5 6"
          strokeWidth="1.8"
        />
        <line
          x1={center.x}
          x2={burn.x}
          y1={center.y}
          y2={burn.y}
          className="stroke-border"
          strokeDasharray="5 6"
          strokeWidth="1.8"
        />
        <path
          d={`M ${center.x + phaseArcRadius} ${center.y} A ${phaseArcRadius} ${phaseArcRadius} 0 0 ${phase < 0 ? 1 : 0} ${
            phaseArcEnd.x
          } ${phaseArcEnd.y}`}
          className="stroke-primary fill-none"
          strokeWidth="2.5"
        />

        <circle cx={center.x} cy={center.y} r="27" fill="url(#phasing-body)" />
        <circle cx={center.x} cy={center.y} r="27" className="stroke-foreground fill-none" strokeWidth="2" />
        <circle cx={target.x} cy={target.y} r="7" className="fill-primary stroke-background" strokeWidth="3" />
        <circle cx={burn.x} cy={burn.y} r="9" className="fill-background stroke-secondary" strokeWidth="3" />
        <circle cx={burn.x} cy={burn.y} r="3.5" className="fill-secondary" />

        <text x={center.x + 52} y={center.y - 21} className="fill-primary text-[15px] font-semibold">
          {Math.abs(result.desiredPhaseChangeDeg).toFixed(1)}°
        </text>
        <text
          x={target.x + (target.x < center.x ? -11 : 11)}
          y={target.y - 11}
          textAnchor={target.x < center.x ? "end" : "start"}
          className="fill-primary text-[13px] font-semibold"
        >
          Target
        </text>

        <g transform="translate(93 276)" aria-label="legend">
          <line x1="0" x2="28" y1="0" y2="0" className="stroke-border" strokeWidth="3" />
          <text x="38" y="5" className="fill-muted-foreground text-[12px]">
            Circular orbit
          </text>
          <line x1="164" x2="192" y1="0" y2="0" className="stroke-secondary" strokeWidth="4" />
          <text x="202" y="5" className="fill-muted-foreground text-[12px]">
            Phasing orbit
          </text>
          <circle cx="361" cy="0" r="7" className="fill-background stroke-secondary" strokeWidth="2.5" />
          <circle cx="361" cy="0" r="2.5" className="fill-secondary" />
          <text x="377" y="5" className="fill-muted-foreground text-[12px]">
            Burn pair
          </text>
        </g>
      </svg>
    </div>
  );
}
