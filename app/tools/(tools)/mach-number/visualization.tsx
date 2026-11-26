"use client";

import { useToolUnits } from "../../components/use-tool-units";
import type { MachCalculatorResult } from "@packages/backend/tools/logic/mach-number";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const regimes = [
  { label: "Subsonic", min: 0, max: 0.8, width: 30, color: "var(--primary)" },
  { label: "Transonic", min: 0.8, max: 1, width: 16, color: "var(--secondary)" },
  { label: "Supersonic", min: 1, max: 3, width: 24, color: "var(--destructive)" },
  { label: "High supersonic", min: 3, max: 5, width: 16, color: "var(--destructive)" },
  { label: "Hypersonic", min: 5, max: 10, width: 14, color: "var(--accent)" },
];

function regimePosition(mach: number) {
  const clampedMach = Math.min(regimes[regimes.length - 1].max, Math.max(regimes[0].min, mach));
  let cumulativeWidth = 0;

  for (const regime of regimes) {
    if (clampedMach <= regime.max) {
      const localPosition = (clampedMach - regime.min) / (regime.max - regime.min);
      return cumulativeWidth + localPosition * regime.width;
    }
    cumulativeWidth += regime.width;
  }

  return 100;
}

function isActiveRegime(regime: string, resultRegime: string) {
  const normalizedRegime = regime.toLowerCase();
  const normalizedResult = resultRegime.toLowerCase();

  return normalizedRegime === normalizedResult || (regime === "Hypersonic" && normalizedResult.includes("hypersonic"));
}

export default function Visualization({
  result,
  velocityUnit,
}: {
  result: MachCalculatorResult;
  velocityUnit: string;
}) {
  const displayUnits = useToolUnits();
  const mach = result.machNumber;
  const isSupersonic = mach >= 1;
  const machAngleDeg = isSupersonic ? (Math.asin(1 / mach) * 180) / Math.PI : null;
  const machAngleRad = machAngleDeg === null ? 0 : (machAngleDeg * Math.PI) / 180;
  const noseX = 492;
  const centerY = 146;
  const maxConeHalfHeight = 116;
  const maxConeLength = 372;
  const idealConeLength = isSupersonic ? maxConeHalfHeight / Math.tan(machAngleRad) : 0;
  const coneLength = isSupersonic ? Math.min(maxConeLength, idealConeLength) : 0;
  const coneHalfHeight = isSupersonic ? Math.min(maxConeHalfHeight, coneLength * Math.tan(machAngleRad)) : 0;
  const coneBaseX = noseX - coneLength;
  const angleArcRadius = isSupersonic ? Math.min(128, Math.max(88, coneLength * 0.58)) : 0;
  const angleLabelX = noseX - angleArcRadius * Math.cos(machAngleRad / 2) - 22;
  const angleLabelY = centerY - angleArcRadius * Math.sin(machAngleRad / 2) - 2;
  const angleArcPath = isSupersonic
    ? Array.from({ length: 14 }, (_, index) => {
        const t = (machAngleRad * index) / 13;
        const x = noseX - angleArcRadius * Math.cos(t);
        const y = centerY - angleArcRadius * Math.sin(t);
        return `${index === 0 ? "M" : "L"} ${x} ${y}`;
      }).join(" ")
    : "";
  const markerLeft = regimePosition(mach);
  const waveRadii = [42, 78, 114, 150];
  const regimeBoundaries = regimes.slice(0, -1).map((regime, index) => ({
    label: regime.max.toString(),
    left: regimes.slice(0, index + 1).reduce((total, item) => total + item.width, 0),
  }));

  return (
    <div className="grid gap-5">
      <div className="overflow-hidden">
        <svg
          viewBox="0 0 720 300"
          role="img"
          aria-label="Mach wave geometry visualization"
          className="h-auto min-h-[250px] w-full"
        >
          <line x1="70" y1={centerY} x2="654" y2={centerY} className="stroke-border" strokeDasharray="6 8" />
          <text x="76" y={centerY - 14} className="fill-muted-foreground text-[12px]">
            flight path
          </text>

          {isSupersonic ? (
            <>
              <path
                d={`M ${noseX} ${centerY} L ${coneBaseX} ${centerY - coneHalfHeight} L ${coneBaseX} ${
                  centerY + coneHalfHeight
                } Z`}
                className="fill-secondary/10"
              />
              <path
                d={`M ${noseX} ${centerY} L ${coneBaseX} ${centerY - coneHalfHeight} M ${noseX} ${centerY} L ${coneBaseX} ${
                  centerY + coneHalfHeight
                }`}
                className="stroke-secondary"
                strokeLinecap="round"
                strokeWidth="3"
              />
            </>
          ) : (
            <>
              {waveRadii.map((radius) => (
                <ellipse
                  key={radius}
                  cx={noseX - 34}
                  cy={centerY}
                  rx={radius}
                  ry={radius}
                  className="stroke-primary/45 fill-none"
                  strokeWidth="2"
                />
              ))}
            </>
          )}

          <line x1="438" y1="220" x2="548" y2="220" className="stroke-primary" strokeLinecap="round" strokeWidth="3" />
          <path d="M 564 220 L 548 211 L 548 229 Z" className="fill-primary" />
          <text x="495" y="206" className="fill-primary text-[12px] font-semibold">
            V
          </text>

          <g transform={`translate(${noseX} ${centerY})`}>
            <path d="M 0 0 L -100 -16 L -72 0 L -100 16 Z" className="fill-primary" />
          </g>

          {isSupersonic && (
            <>
              <path d={angleArcPath} className="stroke-destructive fill-none" strokeLinecap="round" strokeWidth="2.5" />
              <text x={angleLabelX} y={angleLabelY} className="fill-destructive text-[15px] font-semibold">
                μ
              </text>
            </>
          )}
        </svg>
      </div>

      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <span className="bg-primary mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" />
          <div>
            <p className="text-foreground font-medium">Aircraft speed</p>
            <p className="text-muted-foreground">V = {displayUnits.format(result.airspeed, "m/s", 1, velocityUnit)}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span className="bg-muted-foreground mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" />
          <div>
            <p className="text-foreground font-medium">Local sound speed</p>
            <p className="text-muted-foreground">
              a = {displayUnits.format(result.speedOfSound, "m/s", 1, velocityUnit)}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span className="bg-secondary mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" />
          <div>
            <p className="text-foreground font-medium">
              {isSupersonic ? "Trailing Mach cone" : "Expanding pressure waves"}
            </p>
            <p className="text-muted-foreground">
              {isSupersonic
                ? "Disturbances stay behind the aircraft."
                : "Pressure disturbances can move ahead of the aircraft."}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span className="bg-destructive mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" />
          <div>
            <p className="text-foreground font-medium">Mach angle</p>
            <p className="text-muted-foreground">
              {machAngleDeg === null ? "Defined for M ≥ 1" : `μ = ${format(machAngleDeg, 1)}°`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3">
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
            <p className="text-foreground font-semibold">Regime map</p>
          </div>
          <div className="relative pt-7">
            <div className="absolute top-0 -translate-x-1/2 text-center" style={{ left: `${markerLeft}%` }}>
              <div className="text-foreground text-xs font-semibold whitespace-nowrap">M {format(mach, 2)}</div>
              <div className="border-t-foreground mx-auto mt-1 h-0 w-0 border-x-[5px] border-t-[6px] border-x-transparent" />
            </div>
            <div className="bg-muted flex h-3 overflow-hidden rounded-full">
              {regimes.map((regime) => (
                <div
                  key={regime.label}
                  className="border-background/60 h-full border-r last:border-r-0"
                  style={{
                    width: `${regime.width}%`,
                    background: isActiveRegime(regime.label, result.regimeDescription) ? regime.color : "var(--muted)",
                  }}
                />
              ))}
            </div>
            <div className="relative mt-2 h-4 text-[11px]">
              <span className="text-muted-foreground absolute left-0 -translate-x-0">0</span>
              {regimeBoundaries.map((boundary) => (
                <span
                  key={boundary.label}
                  className="text-muted-foreground absolute -translate-x-1/2"
                  style={{ left: `${boundary.left}%` }}
                >
                  {boundary.label}
                </span>
              ))}
              <span className="text-muted-foreground absolute right-0 translate-x-0">10</span>
            </div>
          </div>
        </div>

        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground text-xs">Wave behavior</p>
            <p className="text-foreground font-semibold">
              {isSupersonic ? "Trailing Mach cone" : "Waves propagate forward"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Temperature model</p>
            <p className="text-foreground font-semibold">ISA {displayUnits.format(result.temperatureC, "°C", 1)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
