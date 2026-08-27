import type { EclipseDurationResult } from "@packages/backend/tools/logic/eclipse-duration";

const polarPoint = (centerX: number, centerY: number, radius: number, angleDeg: number) => {
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(angleRad),
    y: centerY + radius * Math.sin(angleRad),
  };
};

const arcPath = (centerX: number, centerY: number, radius: number, startDeg: number, endDeg: number) => {
  const start = polarPoint(centerX, centerY, radius, startDeg);
  const end = polarPoint(centerX, centerY, radius, endDeg);
  const largeArcFlag = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;

  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
};

export default function EclipseDurationVisualization({ result }: { result: EclipseDurationResult }) {
  const centerX = 330;
  const centerY = 170;
  const orbitRadius = 130;
  const bodyRadius = orbitRadius * (result.bodyRadiusKm / result.orbitalRadiusKm);
  const betaRad = (Math.abs(result.betaAngleDeg) * Math.PI) / 180;
  const shadowReach = betaRad < 0.0001 ? Number.POSITIVE_INFINITY : bodyRadius / Math.sin(betaRad);
  const eclipseHalfAngle = result.eclipseHalfAngleDeg;
  const hasEclipse = eclipseHalfAngle !== null;
  const shadowPath = Number.isFinite(shadowReach)
    ? `M ${centerX} ${centerY - bodyRadius} A ${shadowReach} ${bodyRadius} 0 0 1 ${centerX + shadowReach} ${centerY} A ${shadowReach} ${bodyRadius} 0 0 1 ${centerX} ${centerY + bodyRadius} Z`
    : `M ${centerX} ${centerY - bodyRadius} H 660 V ${centerY + bodyRadius} H ${centerX} Z`;
  const eclipseArc =
    eclipseHalfAngle === null ? "" : arcPath(centerX, centerY, orbitRadius, -eclipseHalfAngle, eclipseHalfAngle);
  const sunlightEnd = centerX - bodyRadius - 16;

  return (
    <svg
      aria-label={
        hasEclipse
          ? "Sunlight passing a body, whose projected cylindrical shadow intersects the highlighted arc of a circular orbit"
          : "Sunlight passing a body, whose projected cylindrical shadow stops short of the circular orbit"
      }
      className="block aspect-[660/340] h-auto w-full max-w-full min-w-0"
      role="img"
      viewBox="0 0 660 340"
    >
      <path
        d={shadowPath}
        fill="var(--foreground)"
        fillOpacity="0.07"
        stroke="var(--muted-foreground)"
        strokeOpacity="0.35"
        strokeWidth="2"
      />

      <circle cx={centerX} cy={centerY} r={orbitRadius} fill="none" stroke="var(--border)" strokeWidth="2.5" />
      {hasEclipse && <path d={eclipseArc} fill="none" stroke="var(--chart-1)" strokeLinecap="round" strokeWidth="9" />}

      <circle cx="62" cy={centerY} r="22" fill="var(--chart-4)" fillOpacity="0.9" />
      <path
        d={`M 98 ${centerY} H ${sunlightEnd - 22}`}
        fill="none"
        stroke="var(--chart-4)"
        strokeLinecap="butt"
        strokeWidth="3"
      />
      <path
        d={`M ${sunlightEnd - 22} ${centerY - 9} L ${sunlightEnd} ${centerY} L ${sunlightEnd - 22} ${centerY + 9} Z`}
        fill="var(--chart-4)"
      />

      <circle
        cx={centerX}
        cy={centerY}
        r={bodyRadius}
        fill="var(--muted)"
        stroke="var(--foreground)"
        strokeWidth="2.5"
      />
    </svg>
  );
}
