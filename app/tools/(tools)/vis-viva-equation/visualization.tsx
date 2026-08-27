import type { VisVivaResult } from "@packages/backend/tools/logic/vis-viva-equation";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function VisVivaVisualization({ result }: { result: VisVivaResult }) {
  const ellipseRx = 178;
  const ellipseRy = clamp(
    ellipseRx * Math.sqrt(Math.max(0.18, 1 - Math.abs(1 - result.radiusKm / result.semiMajorAxisKm))),
    82,
    132,
  );
  const center = { x: 334, y: 144 };
  const angleRad = -0.72;
  const orbitPoint = {
    x: center.x + ellipseRx * Math.cos(angleRad),
    y: center.y + ellipseRy * Math.sin(angleRad),
  };
  const focusOffset = clamp(ellipseRx * Math.abs(1 - result.radiusKm / result.semiMajorAxisKm) * 0.42, 22, 72);
  const focus = { x: center.x - focusOffset, y: center.y };
  const tangent = {
    x1: orbitPoint.x - 54 * Math.sin(angleRad),
    y1: orbitPoint.y + 38 * Math.cos(angleRad),
    x2: orbitPoint.x + 66 * Math.sin(angleRad),
    y2: orbitPoint.y - 46 * Math.cos(angleRad),
  };

  return (
    <div className="grid gap-5">
      <svg
        aria-label="Elliptical orbit with radius line and velocity tangent"
        className="h-[292px] w-full min-w-0"
        role="img"
        viewBox="0 0 660 292"
      >
        <defs>
          <ToolArrowMarker id="vis-viva-velocity-arrow" className="fill-primary" />
          <radialGradient id="vis-viva-body" cx="40%" cy="34%" r="72%">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.48" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.16" />
          </radialGradient>
        </defs>

        <ellipse
          cx={center.x}
          cy={center.y}
          rx={ellipseRx}
          ry={ellipseRy}
          fill="none"
          stroke="var(--border)"
          strokeDasharray="6 8"
          strokeWidth="2.2"
        />
        <ellipse
          cx={center.x}
          cy={center.y}
          rx={ellipseRx}
          ry={ellipseRy}
          className="stroke-primary fill-none"
          strokeLinecap="round"
          strokeWidth="3.4"
        />
        <line
          x1={focus.x}
          x2={orbitPoint.x}
          y1={focus.y}
          y2={orbitPoint.y}
          stroke="var(--chart-1)"
          strokeDasharray="5 8"
          strokeLinecap="round"
          strokeWidth="2.6"
        />
        <ToolArrowLine
          fromX={tangent.x1}
          fromY={tangent.y1}
          toX={tangent.x2}
          toY={tangent.y2}
          markerId="vis-viva-velocity-arrow"
          className="stroke-primary fill-none"
          strokeWidth="3"
        />
        <circle
          cx={focus.x}
          cy={focus.y}
          r="28"
          fill="url(#vis-viva-body)"
          stroke="var(--foreground)"
          strokeWidth="2.6"
        />
        <circle
          cx={orbitPoint.x}
          cy={orbitPoint.y}
          r="8"
          fill="var(--chart-1)"
          stroke="var(--background)"
          strokeWidth="2.5"
        />

        <text x="92" y="70" className="fill-muted-foreground text-[12px]">
          semi-major axis
        </text>
        <text x="92" y="92" className="fill-foreground text-[16px] font-semibold">
          {format(result.semiMajorAxisKm, 0)} km
        </text>
        <text x="410" y="238" className="fill-muted-foreground text-[12px]">
          current radius
        </text>
        <text x="410" y="260" className="fill-foreground text-[16px] font-semibold">
          {format(result.radiusKm, 0)} km
        </text>
      </svg>

      <div className="grid gap-4 text-sm sm:grid-cols-3">
        <Readout
          label="Orbital velocity"
          value={`${format(result.orbitalVelocityKms, 5)} km/s`}
          detail={`${format(result.orbitalVelocityMs, 2)} m/s at the sampled radius`}
        />
        <Readout
          label="Specific energy"
          value={`${format(result.specificOrbitalEnergyKm2S2, 5)} km2/s2`}
          detail="set by the semi-major axis"
        />
        <Readout
          label="Geometry"
          value={`r/a ${format(result.radiusKm / result.semiMajorAxisKm, 3)}`}
          detail={`${format(result.radiusKm, 0)} km radius, ${format(result.semiMajorAxisKm, 0)} km semi-major axis`}
        />
      </div>
    </div>
  );
}

function Readout({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p className="text-foreground mt-1 text-lg font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}
