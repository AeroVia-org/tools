"use client";

import type { ExpansionFanResult } from "@packages/backend/tools/logic/prandtl-meyer-expansion";

interface PrandtlMeyerVisualizationProps {
  fan: ExpansionFanResult;
}

const DEG_TO_RAD = Math.PI / 180;

function polarX(originX: number, length: number, angleDeg: number) {
  return originX + length * Math.cos(angleDeg * DEG_TO_RAD);
}

function polarY(originY: number, length: number, angleDeg: number) {
  return originY + length * Math.sin(angleDeg * DEG_TO_RAD);
}

function lineEndBeforeTip(x1: number, y1: number, x2: number, y2: number, inset: number) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length <= inset) return { x: x1, y: y1 };

  return {
    x: x2 - ((x2 - x1) / length) * inset,
    y: y2 - ((y2 - y1) / length) * inset,
  };
}

function arrowHeadPath(tipX: number, tipY: number, angleDeg: number, size = 14) {
  const angleRad = angleDeg * DEG_TO_RAD;
  const directionX = Math.cos(angleRad);
  const directionY = Math.sin(angleRad);
  const baseX = tipX - directionX * size;
  const baseY = tipY - directionY * size;
  const perpendicularX = -directionY;
  const perpendicularY = directionX;
  const halfWidth = size * 0.42;

  return `M ${tipX} ${tipY} L ${baseX + perpendicularX * halfWidth} ${baseY + perpendicularY * halfWidth} L ${
    baseX - perpendicularX * halfWidth
  } ${baseY - perpendicularY * halfWidth} Z`;
}

function arcPath(originX: number, originY: number, radius: number, startDeg: number, endDeg: number) {
  const startX = polarX(originX, radius, startDeg);
  const startY = polarY(originY, radius, startDeg);
  const endX = polarX(originX, radius, endDeg);
  const endY = polarY(originY, radius, endDeg);
  const largeArcFlag = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweepFlag = endDeg >= startDeg ? 1 : 0;

  return `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${endX} ${endY}`;
}

function arcArrowHeadPath(originX: number, originY: number, radius: number, endDeg: number, size = 8) {
  return arrowHeadPath(polarX(originX, radius, endDeg), polarY(originY, radius, endDeg), endDeg + 90, size);
}

export function PrandtlMeyerVisualization({ fan }: PrandtlMeyerVisualizationProps) {
  const cornerX = 300;
  const cornerY = 226;
  const wallAngle = fan.turnAngleDeg;
  const downstreamWallEndX = polarX(cornerX, 355, wallAngle);
  const downstreamWallEndY = polarY(cornerY, 355, wallAngle);
  const upstreamArrowTip = { x: 306, y: 150 };
  const upstreamArrowStartX = 160;
  const upstreamArrowEnd = lineEndBeforeTip(upstreamArrowStartX, 150, upstreamArrowTip.x, upstreamArrowTip.y, 15);
  const downstreamArrowTip = { x: polarX(386, 190, wallAngle), y: polarY(176, 190, wallAngle) };
  const downstreamArrowEnd = lineEndBeforeTip(386, 176, downstreamArrowTip.x, downstreamArrowTip.y, 15);
  const upstreamFanAngle = -fan.upstreamMachAngleDeg;
  const downstreamFanAngle = wallAngle - fan.downstreamMachAngleDeg;
  const fanLines = Array.from(
    { length: 9 },
    (_, index) => upstreamFanAngle + (index / 8) * (downstreamFanAngle - upstreamFanAngle),
  );
  const angleLabelX = polarX(cornerX, 104, wallAngle * 0.55);
  const angleLabelY = polarY(cornerY, 104, wallAngle * 0.55);

  return (
    <section className="border-border grid min-w-0 gap-4 border-t pt-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h3 className="text-foreground text-base font-semibold">Expansion fan geometry</h3>
          <p className="text-muted-foreground text-sm">
            Turning through the fan increases ν(M), accelerates the flow, and narrows the Mach angle.
          </p>
        </div>
        <p className="text-muted-foreground text-sm">M₂ {fan.downstreamMach.toFixed(3)}</p>
      </div>

      <svg
        aria-label="Prandtl-Meyer expansion fan visualization"
        className="block h-[330px] w-full"
        role="img"
        viewBox="0 0 720 390"
      >
        <path
          d={`M70 ${cornerY} H${cornerX}`}
          className="stroke-border fill-none"
          strokeLinecap="round"
          strokeWidth="6"
        />
        <path
          d={`M${cornerX} ${cornerY} L${downstreamWallEndX} ${downstreamWallEndY}`}
          className="stroke-border fill-none"
          strokeLinecap="round"
          strokeWidth="6"
        />
        <line
          x1={cornerX}
          y1={cornerY}
          x2="656"
          y2={cornerY}
          className="stroke-muted-foreground"
          strokeDasharray="7 8"
          strokeWidth="1.5"
        />
        <line
          x1={upstreamArrowStartX}
          y1="150"
          x2={upstreamArrowEnd.x}
          y2={upstreamArrowEnd.y}
          className="stroke-primary"
          strokeLinecap="round"
          strokeWidth="4.2"
        />
        <path d={arrowHeadPath(upstreamArrowTip.x, upstreamArrowTip.y, 0, 15)} className="fill-primary" />
        <line
          x1="386"
          y1="176"
          x2={downstreamArrowEnd.x}
          y2={downstreamArrowEnd.y}
          className="stroke-secondary"
          strokeLinecap="round"
          strokeWidth="4.2"
        />
        <path d={arrowHeadPath(downstreamArrowTip.x, downstreamArrowTip.y, wallAngle, 15)} className="fill-secondary" />
        {fanLines.map((angle, index) => (
          <line
            key={angle}
            x1={cornerX}
            y1={cornerY}
            x2={polarX(cornerX, 230 + index * 6, angle)}
            y2={polarY(cornerY, 230 + index * 6, angle)}
            className="stroke-primary/35"
            strokeDasharray="5 7"
            strokeWidth="1.5"
          />
        ))}
        <path
          d={arcPath(cornerX, cornerY, 78, 0, wallAngle)}
          className="stroke-secondary fill-none"
          strokeWidth="2.5"
        />
        <path d={arcArrowHeadPath(cornerX, cornerY, 78, wallAngle)} className="fill-secondary" />
        <text x={angleLabelX} y={angleLabelY + 20} className="fill-secondary text-[18px] font-semibold">
          θ
        </text>
        <text x="244" y="126" textAnchor="middle" className="fill-primary text-[22px] font-bold">
          M₁ {fan.upstreamMach.toFixed(2)}
        </text>
        <text x="438" y="154" className="fill-secondary text-[22px] font-bold">
          M₂ {fan.downstreamMach.toFixed(2)}
        </text>
      </svg>

      <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3 xl:grid-cols-5">
        <AngleReadout
          colorClass="text-secondary"
          detail="flow turn at the convex corner"
          label="Expansion turn θ"
          value={`${fan.turnAngleDeg.toFixed(2)}°`}
        />
        <AngleReadout
          detail="upstream Prandtl-Meyer angle"
          label="ν₁"
          value={`${fan.upstreamPrandtlMeyerAngleDeg.toFixed(2)}°`}
        />
        <AngleReadout
          detail="downstream Prandtl-Meyer angle"
          label="ν₂"
          value={`${fan.downstreamPrandtlMeyerAngleDeg.toFixed(2)}°`}
        />
        <AngleReadout detail="upstream Mach angle" label="μ₁" value={`${fan.upstreamMachAngleDeg.toFixed(2)}°`} />
        <AngleReadout detail="downstream Mach angle" label="μ₂" value={`${fan.downstreamMachAngleDeg.toFixed(2)}°`} />
      </div>
    </section>
  );
}

function AngleReadout({
  colorClass = "text-foreground",
  detail,
  label,
  value,
}: {
  colorClass?: string;
  detail: string;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p className={`${colorClass} mt-1 text-lg font-semibold tabular-nums`}>{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}
