import type { PowerEnergyBudgetResult } from "@packages/backend/tools/logic/power-energy-budget";
import { ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const polarPoint = (centerX: number, centerY: number, radius: number, degrees: number) => {
  const radians = (degrees * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(radians),
    y: centerY + radius * Math.sin(radians),
  };
};

const arcPath = (centerX: number, centerY: number, radius: number, startDegrees: number, sweepDegrees: number) => {
  const safeSweep = Math.min(359.5, Math.max(0, sweepDegrees));
  const start = polarPoint(centerX, centerY, radius, startDegrees);
  const end = polarPoint(centerX, centerY, radius, startDegrees + safeSweep);
  const largeArcFlag = safeSweep > 180 ? 1 : 0;

  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
};

export default function PowerEnergyBudgetVisualization({ result }: { result: PowerEnergyBudgetResult }) {
  const sunlightPercent = Math.min(100, Math.max(0, (result.sunlightMinutes / result.orbitPeriodMinutes) * 100));
  const eclipsePercent = Math.min(
    100 - sunlightPercent,
    Math.max(0, (result.eclipseMinutes / result.orbitPeriodMinutes) * 100),
  );
  const coastPercent = Math.max(0, 100 - sunlightPercent - eclipsePercent);
  const sunlightSweepDegrees = sunlightPercent * 3.6;
  const eclipseSweepDegrees = eclipsePercent * 3.6;
  const coastSweepDegrees = coastPercent * 3.6;
  const eclipseStartDegrees = -eclipseSweepDegrees / 2;
  const sunlightStartDegrees = eclipseSweepDegrees / 2 + coastSweepDegrees / 2;
  const orbitCenterX = 320;
  const orbitCenterY = 142;
  const orbitRadius = 104;
  const bodyRadius = 54;
  const satellitePoint = polarPoint(orbitCenterX, orbitCenterY, orbitRadius, -104);

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2 className="text-foreground text-xl font-semibold">Orbit power balance</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Solar generation must carry sunlit loads and replace battery energy before the next eclipse.
          </p>
        </div>
        <p className="text-muted-foreground text-sm">
          {format(result.sunlightMinutes, 0)} min sun / {format(result.eclipseMinutes, 0)} min eclipse
        </p>
      </div>

      <svg
        className="aspect-[660/292] w-full min-w-0"
        viewBox="0 0 660 292"
        role="img"
        aria-label="Spacecraft orbit sunlight and eclipse energy budget"
      >
        <defs>
          <ToolArrowMarker id="sun-ray-arrow" size="compact" fill="var(--chart-4)" />
          <radialGradient id="planet-lit" cx="38%" cy="35%" r="70%">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.65" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.18" />
          </radialGradient>
          <linearGradient id="orbit-shadow" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="var(--foreground)" stopOpacity="0.04" />
          </linearGradient>
          <clipPath id="planet-clip">
            <circle cx={orbitCenterX} cy={orbitCenterY} r={bodyRadius} />
          </clipPath>
        </defs>

        <g aria-label="sun source">
          <SunIcon x={72} y={88} />
          <text x="48" y="148" className="fill-muted-foreground text-[12px]">
            Sun
          </text>
          {[-22, 0, 22].map((offset) => (
            <path
              key={offset}
              d={`M 118 ${orbitCenterY + offset} C 158 ${orbitCenterY + offset * 0.84} 190 ${
                orbitCenterY + offset * 0.28
              } 224 ${orbitCenterY}`}
              className="fill-none"
              markerEnd={offset === 0 ? "url(#sun-ray-arrow)" : undefined}
              stroke="var(--chart-4)"
              strokeLinecap="butt"
              strokeOpacity="0.72"
              strokeWidth={offset === 0 ? 3 : 2}
            />
          ))}
        </g>

        <g aria-label="orbit timing">
          <path
            d={`M ${orbitCenterX + bodyRadius - 2} ${orbitCenterY - bodyRadius * 0.72} C 430 82 548 88 628 116 L 628 168 C 548 196 430 202 ${
              orbitCenterX + bodyRadius - 2
            } ${orbitCenterY + bodyRadius * 0.72} Z`}
            fill="url(#orbit-shadow)"
          />
          <circle
            cx={orbitCenterX}
            cy={orbitCenterY}
            r={bodyRadius}
            fill="url(#planet-lit)"
            className="stroke-foreground"
            strokeWidth="2.5"
          />
          <rect
            x={orbitCenterX}
            y={orbitCenterY - bodyRadius}
            width={bodyRadius}
            height={bodyRadius * 2}
            clipPath="url(#planet-clip)"
            className="fill-foreground/15"
          />
          <circle
            cx={orbitCenterX}
            cy={orbitCenterY}
            r={orbitRadius}
            className="stroke-border/60 fill-none"
            strokeWidth="12"
          />
          {sunlightSweepDegrees > 0.5 && (
            <path
              d={arcPath(orbitCenterX, orbitCenterY, orbitRadius, sunlightStartDegrees, sunlightSweepDegrees)}
              className="fill-none"
              stroke="var(--chart-4)"
              strokeLinecap="round"
              strokeWidth="12"
            />
          )}
          {eclipseSweepDegrees > 0.5 && (
            <path
              d={arcPath(orbitCenterX, orbitCenterY, orbitRadius, eclipseStartDegrees, eclipseSweepDegrees)}
              className="fill-none"
              stroke="var(--chart-1)"
              strokeLinecap="round"
              strokeWidth="12"
            />
          )}
          {coastSweepDegrees > 0.5 && (
            <path
              d={arcPath(orbitCenterX, orbitCenterY, orbitRadius, eclipseSweepDegrees / 2, coastSweepDegrees)}
              className="stroke-muted-foreground/50 fill-none"
              strokeLinecap="round"
              strokeWidth="12"
            />
          )}

          <SatelliteIcon x={satellitePoint.x} y={satellitePoint.y} rotate={-14} />
          <text x="430" y="62" className="fill-muted-foreground text-[12px]">
            eclipse shadow
          </text>
          <text x="194" y="250" className="fill-muted-foreground text-[12px]">
            sunlight
          </text>
          <circle cx="176" cy="246" r="5" fill="var(--chart-4)" />
          <text x="306" y="250" className="fill-muted-foreground text-[12px]">
            eclipse
          </text>
          <circle cx="288" cy="246" r="5" fill="var(--chart-1)" />
        </g>
      </svg>

      <div className="grid gap-4 text-sm sm:grid-cols-3">
        <Readout
          label="End-of-life array"
          value={`${format(result.requiredArrayPowerEolW, 1)} W`}
          detail={`${format(result.requiredArrayPowerBolW, 1)} W beginning-of-life before degradation`}
        />
        <Readout
          label="Battery at bus"
          value={`${format(result.batteryCapacityAtBusWh, 1)} Wh`}
          detail={`${format(result.batteryDepthOfDischargePercent, 0)}% depth of discharge drives installed capacity`}
        />
        <Readout
          label="Total orbit load"
          value={`${format(result.loadEnergyPerOrbitWh, 1)} Wh`}
          detail={`${format(result.distributionEfficiencyPercent, 0)}% distribution efficiency, ${format(
            result.batteryRoundTripEfficiencyPercent,
            0,
          )}% battery round trip`}
        />
      </div>
    </div>
  );
}

function SunIcon({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-label="sun icon">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((degrees) => {
        const start = polarPoint(0, 0, 31, degrees);
        const end = polarPoint(0, 0, 44, degrees);
        return (
          <line
            key={degrees}
            x1={start.x}
            x2={end.x}
            y1={start.y}
            y2={end.y}
            stroke="var(--chart-4)"
            strokeLinecap="round"
            strokeWidth="3"
          />
        );
      })}
      <circle r="22" fill="var(--chart-4)" fillOpacity="0.9" />
      <circle r="31" className="stroke-border fill-none" strokeWidth="1.5" />
    </g>
  );
}

function SatelliteIcon({ x, y, rotate }: { x: number; y: number; rotate: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} aria-label="spacecraft icon">
      <rect x="-17" y="-8" width="34" height="16" rx="3" className="fill-primary" />
      <rect x="-42" y="-6" width="22" height="12" rx="2" className="fill-muted-foreground/45" />
      <rect x="20" y="-6" width="22" height="12" rx="2" className="fill-muted-foreground/45" />
    </g>
  );
}

function Readout({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p className="text-foreground mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}
