"use client";

import type { ObliqueShockResult } from "@packages/backend/tools/logic/oblique-shock";

interface VisualizationProps {
  result: ObliqueShockResult;
  solution: "weak" | "strong";
}

const DEG_TO_RAD = Math.PI / 180;

function polarX(originX: number, length: number, angleRad: number) {
  return originX + length * Math.cos(angleRad);
}

function polarY(originY: number, length: number, angleRad: number) {
  return originY - length * Math.sin(angleRad);
}

function lineEndBeforeTip(x1: number, y1: number, x2: number, y2: number, inset: number) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length <= inset) return { x: x1, y: y1 };

  return {
    x: x2 - ((x2 - x1) / length) * inset,
    y: y2 - ((y2 - y1) / length) * inset,
  };
}

function arrowHeadPath(tipX: number, tipY: number, angleRad: number, size = 13) {
  const directionX = Math.cos(angleRad);
  const directionY = -Math.sin(angleRad);
  const baseX = tipX - directionX * size;
  const baseY = tipY - directionY * size;
  const perpendicularX = -directionY;
  const perpendicularY = directionX;
  const halfWidth = size * 0.43;

  return `M ${tipX} ${tipY} L ${baseX + perpendicularX * halfWidth} ${baseY + perpendicularY * halfWidth} L ${
    baseX - perpendicularX * halfWidth
  } ${baseY - perpendicularY * halfWidth} Z`;
}

function arcPath(originX: number, originY: number, radius: number, startRad: number, endRad: number) {
  const startX = polarX(originX, radius, startRad);
  const startY = polarY(originY, radius, startRad);
  const endX = polarX(originX, radius, endRad);
  const endY = polarY(originY, radius, endRad);
  const largeArcFlag = Math.abs(endRad - startRad) > Math.PI ? 1 : 0;

  return `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${endX} ${endY}`;
}

function arcArrowHeadPath(originX: number, originY: number, radius: number, endRad: number, size = 8) {
  return arrowHeadPath(polarX(originX, radius, endRad), polarY(originY, radius, endRad), Math.PI / 2 + endRad, size);
}

export default function Visualization({ result, solution }: VisualizationProps) {
  const thetaRad = result.deflectionAngle * DEG_TO_RAD;
  const betaRad = result.waveAngle * DEG_TO_RAD;
  const machAngleRad = result.machAngle * DEG_TO_RAD;
  const originX = 112;
  const originY = 250;
  const wedgeLength = 370;
  const maxShockByTop = (originY - 64) / Math.max(Math.sin(betaRad), 0.08);
  const maxShockByRight = (650 - originX) / Math.max(Math.cos(betaRad), 0.08);
  const shockLength = Math.min(340, maxShockByTop, maxShockByRight);
  const wedgeTopEndX = polarX(originX, wedgeLength, thetaRad);
  const wedgeTopEndY = polarY(originY, wedgeLength, thetaRad);
  const shockEndX = polarX(originX, shockLength, betaRad);
  const shockEndY = polarY(originY, shockLength, betaRad);
  const shockLineEnd = lineEndBeforeTip(originX, originY, shockEndX, shockEndY, 13);
  const cosTheta = Math.max(Math.cos(thetaRad), 0.08);
  const sinTheta = Math.max(Math.sin(thetaRad), 0.08);
  const machLineLength = Math.min(shockLength * 0.86, 250);
  const machLineEndX = polarX(originX, machLineLength, machAngleRad);
  const machLineEndY = polarY(originY, machLineLength, machAngleRad);
  const betaArcRadius = 104;
  const thetaArcRadius = 68;
  const machArcRadius = 138;
  const diagramStrokeWidth = 3.5;
  const streamlines = [0.34, 0.54, 0.74].map((fraction) => {
    const startX = polarX(originX, shockLength * fraction, betaRad);
    const startY = polarY(originY, shockLength * fraction, betaRad);
    const availableLengthByRight = (650 - startX) / cosTheta;
    const availableLengthByTop = thetaRad > 0.01 ? (startY - 58) / sinTheta : 260;
    const downstreamLength = Math.max(96, Math.min(260, availableLengthByRight, availableLengthByTop));
    const endX = startX + downstreamLength * Math.cos(thetaRad);
    const endY = startY - downstreamLength * Math.sin(thetaRad);

    return {
      downstreamLineEnd: lineEndBeforeTip(startX + 10, startY, endX, endY, 13),
      endX,
      endY,
      incomingLineEnd: lineEndBeforeTip(44, startY, startX - 14, startY, 13),
      startX,
      startY,
    };
  });
  const topStreamline = streamlines[2];
  const upstreamLabelY = Math.max(topStreamline.startY - 28, 52);
  const downstreamLabelX = Math.min(topStreamline.endX - 112, 502);
  const downstreamLabelY = Math.max(topStreamline.endY - 44, 58);

  return (
    <div className="grid gap-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h3 className="text-foreground text-xl font-semibold">Attached shock geometry</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Flow turns across the wedge and compresses behind the shock.
          </p>
        </div>
        <p className="text-muted-foreground text-sm capitalize">{solution} solution</p>
      </div>

      <svg className="h-[260px] w-full" viewBox="0 50 720 230" role="img" aria-label="Oblique shock and wedge geometry">
        <g aria-label="wedge and shock">
          <line
            x1={originX}
            y1={originY}
            x2="592"
            y2={originY}
            className="stroke-border"
            strokeWidth={diagramStrokeWidth}
          />
          <line
            x1={originX}
            y1={originY}
            x2={wedgeTopEndX}
            y2={wedgeTopEndY}
            className="stroke-foreground"
            strokeWidth={diagramStrokeWidth}
          />
          <line
            x1={originX}
            y1={originY}
            x2={shockLineEnd.x}
            y2={shockLineEnd.y}
            className="stroke-destructive"
            strokeDasharray="8 7"
            strokeLinecap="butt"
            strokeWidth={diagramStrokeWidth}
          />
          <path d={arrowHeadPath(shockEndX, shockEndY, betaRad, 14)} className="fill-destructive" />
          <line
            x1={originX}
            y1={originY}
            x2={machLineEndX}
            y2={machLineEndY}
            className="stroke-secondary"
            strokeDasharray="5 7"
            strokeLinecap="round"
            strokeWidth={diagramStrokeWidth}
          />
        </g>

        <g aria-label="streamlines">
          {streamlines.map((streamline, index) => (
            <g key={`incoming-${index}`}>
              <line
                x1="44"
                y1={streamline.startY}
                x2={streamline.incomingLineEnd.x}
                y2={streamline.incomingLineEnd.y}
                className="stroke-primary"
                strokeLinecap="butt"
                strokeWidth={diagramStrokeWidth}
              />
              <path d={arrowHeadPath(streamline.startX - 14, streamline.startY, 0, 13)} className="fill-primary" />
            </g>
          ))}
          {streamlines.map((streamline, index) => (
            <g key={`downstream-${index}`}>
              <line
                x1={streamline.startX + 10}
                y1={streamline.startY}
                x2={streamline.downstreamLineEnd.x}
                y2={streamline.downstreamLineEnd.y}
                className="stroke-primary"
                strokeLinecap="butt"
                strokeWidth={diagramStrokeWidth}
              />
              <path d={arrowHeadPath(streamline.endX, streamline.endY, thetaRad, 13)} className="fill-primary" />
            </g>
          ))}
        </g>

        <g aria-label="angle markers">
          <path
            d={arcPath(originX, originY, betaArcRadius, 0, betaRad)}
            className="stroke-destructive fill-none"
            strokeWidth={diagramStrokeWidth}
          />
          <path d={arcArrowHeadPath(originX, originY, betaArcRadius, betaRad)} className="fill-destructive" />
          <path
            d={arcPath(originX, originY, thetaArcRadius, 0, thetaRad)}
            className="stroke-primary fill-none"
            strokeWidth={diagramStrokeWidth}
          />
          <path d={arcArrowHeadPath(originX, originY, thetaArcRadius, thetaRad)} className="fill-primary" />
          <path
            d={arcPath(originX, originY, machArcRadius, 0, machAngleRad)}
            className="stroke-secondary fill-none"
            strokeWidth={diagramStrokeWidth}
          />
          <path d={arcArrowHeadPath(originX, originY, machArcRadius, machAngleRad)} className="fill-secondary" />
        </g>

        <g aria-label="diagram labels">
          <text x="74" y={upstreamLabelY} className="fill-primary text-[22px] font-semibold">
            M₁ {result.upstreamMach.toFixed(2)}
          </text>
          <text x={downstreamLabelX} y={downstreamLabelY} className="fill-primary text-[22px] font-semibold">
            M₂ {result.downstreamMach.toFixed(2)}
          </text>
        </g>
      </svg>

      <div className="grid gap-3 text-sm sm:grid-cols-4">
        <AngleReadout
          colorClass="text-destructive"
          label="β wave angle"
          note="shock inclination"
          value={`${result.waveAngle.toFixed(2)}°`}
        />
        <AngleReadout
          colorClass="text-primary"
          label="θ flow deflection"
          note="wedge turn"
          value={`${result.deflectionAngle.toFixed(2)}°`}
        />
        <AngleReadout
          colorClass="text-secondary"
          label="μ Mach angle"
          note="upstream limit"
          value={`${result.machAngle.toFixed(2)}°`}
        />
        <AngleReadout
          colorClass="text-muted-foreground"
          label="θmax attached"
          note="detachment threshold"
          value={`${result.maxDeflectionAngle.toFixed(2)}°`}
        />
      </div>
    </div>
  );
}

function AngleReadout({
  colorClass,
  label,
  note,
  value,
}: {
  colorClass: string;
  label: string;
  note: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className={`text-xs font-semibold ${colorClass}`}>{label}</p>
      <p className="text-foreground mt-1 text-lg font-semibold">{value}</p>
      <p className="text-muted-foreground text-xs">{note}</p>
    </div>
  );
}
