import type { RivetGroupLoadDistributionResult } from "@packages/backend/tools/logic/rivet-group-load-distribution";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function Readout({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p className="text-foreground mt-1 text-lg font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}

function FastenerPattern({
  result,
  centerX,
  centerY,
  radius,
  markerPrefix,
}: {
  result: RivetGroupLoadDistributionResult;
  centerX: number;
  centerY: number;
  radius: number;
  markerPrefix: "rivet-group-desktop" | "rivet-group-mobile";
}) {
  const maxShear = Math.max(result.conservativeMaxShearPerFastenerN, 1);
  const fastenerDotRadius = clamp(42 / Math.max(result.fastenerLoadSamples.length, 6), 4, 7);
  const forceScale = radius * 0.32;

  return (
    <g aria-label="circular fastener group">
      <circle cx={centerX} cy={centerY} r={radius} className="stroke-border fill-none" strokeDasharray="7 8" />
      <circle cx={centerX} cy={centerY} r="4" className="fill-muted-foreground" />
      <text x={centerX - 24} y={centerY - 12} className="fill-muted-foreground text-[12px]">
        centroid
      </text>

      {result.fastenerLoadSamples.map((sample) => {
        const x = centerX + sample.xNormalized * radius;
        const y = centerY + sample.yNormalized * radius;
        const loadRatio = sample.resultantShearN / maxShear;
        const dotRadius = fastenerDotRadius + loadRatio * 5;
        const lineLength = clamp(loadRatio * forceScale, 12, forceScale);
        const vectorX = sample.momentShearXComponentN;
        const vectorY = sample.directShearYComponentN + sample.momentShearYComponentN;
        const vectorMagnitude = Math.max(Math.sqrt(vectorX ** 2 + vectorY ** 2), 1);
        const endX = x + (vectorX / vectorMagnitude) * lineLength;
        const endY = y + (vectorY / vectorMagnitude) * lineLength;
        const isGoverning = Math.abs(sample.resultantShearN - maxShear) < maxShear * 0.005;

        return (
          <g key={sample.index}>
            <ToolArrowLine
              fromX={x}
              fromY={y}
              toX={endX}
              toY={endY}
              markerId={`${markerPrefix}-force-arrow`}
              className={isGoverning ? "stroke-primary" : "stroke-secondary/70"}
              strokeWidth={isGoverning ? "4" : "2.5"}
            />
            <circle
              cx={x}
              cy={y}
              r={dotRadius}
              className={isGoverning ? "fill-primary stroke-background" : "fill-secondary/35 stroke-secondary"}
              strokeWidth={isGoverning ? "3" : "2"}
            />
          </g>
        );
      })}
    </g>
  );
}

export default function RivetGroupLoadDistributionVisualization({
  result,
}: {
  result: RivetGroupLoadDistributionResult;
}) {
  const eccentricityLabel =
    result.loadEccentricityM === null ? "pure moment" : `e = ${format(result.loadEccentricityM * 1000, 1)} mm`;
  const directKn = result.directShearPerFastenerN / 1000;
  const momentKn = result.momentShearPerFastenerN / 1000;
  const maxKn = result.conservativeMaxShearPerFastenerN / 1000;
  const momentRatio =
    result.momentToDirectShearRatio === null ? "not available" : `${format(result.momentToDirectShearRatio, 2)}x`;

  return (
    <div className="grid min-w-0 gap-5">
      <svg
        aria-label="Circular rivet group with direct shear, eccentric moment, and governing fastener load"
        className="hidden h-[390px] w-full min-w-0 sm:block"
        role="img"
        viewBox="0 0 720 390"
      >
        <defs>
          <ToolArrowMarker id="rivet-group-desktop-load-arrow" size="heavy" className="fill-primary" />
          <ToolArrowMarker id="rivet-group-desktop-force-arrow" className="fill-secondary" />
        </defs>

        <g aria-label="applied eccentric load">
          <ToolArrowLine
            fromX={70}
            fromY={66}
            toX={70}
            toY={190}
            markerId="rivet-group-desktop-load-arrow"
            size="heavy"
            className="stroke-primary"
            strokeWidth="5"
          />
          <path
            d="M 152 76 C 212 40 292 48 340 98"
            className="stroke-primary fill-none"
            markerEnd="url(#rivet-group-desktop-load-arrow)"
            strokeDasharray="7 8"
            strokeLinecap="butt"
            strokeWidth="3"
          />
          <text x="42" y="52" className="fill-primary text-[13px] font-semibold">
            P = {format(result.appliedShearN / 1000, 2)} kN
          </text>
          <text x="152" y="52" className="fill-primary text-[13px] font-semibold">
            M = {format(result.appliedMomentNm, 1)} N m
          </text>
          <text x="42" y="224" className="fill-muted-foreground text-[12px]">
            {eccentricityLabel}
          </text>
        </g>

        <FastenerPattern result={result} centerX={316} centerY={204} markerPrefix="rivet-group-desktop" radius={100} />

        <g aria-label="governing fastener legend">
          <circle cx="52" cy="318" r="7" className="fill-primary stroke-background" strokeWidth="3" />
          <ToolArrowLine
            fromX={70}
            fromY={318}
            toX={112}
            toY={318}
            markerId="rivet-group-desktop-load-arrow"
            size="heavy"
            className="stroke-primary"
            strokeWidth="3"
          />
          <text x="44" y="346" className="fill-foreground text-[14px] font-semibold">
            peak fastener = {format(maxKn, 2)} kN
          </text>
          <text x="44" y="368" className="fill-muted-foreground text-[12px]">
            orthogonal check: {format(result.resultantShearPerFastenerN / 1000, 2)} kN
          </text>
        </g>
      </svg>

      <svg
        aria-label="Mobile circular rivet group load distribution"
        className="block h-[620px] w-full min-w-0 sm:hidden"
        role="img"
        viewBox="0 0 390 620"
      >
        <defs>
          <ToolArrowMarker id="rivet-group-mobile-load-arrow" size="heavy" className="fill-primary" />
          <ToolArrowMarker id="rivet-group-mobile-force-arrow" className="fill-secondary" />
        </defs>

        <ToolArrowLine
          fromX={54}
          fromY={60}
          toX={54}
          toY={148}
          markerId="rivet-group-mobile-load-arrow"
          size="heavy"
          className="stroke-primary"
          strokeWidth="5"
        />
        <path
          d="M 102 66 C 150 38 214 46 250 88"
          className="stroke-primary fill-none"
          markerEnd="url(#rivet-group-mobile-load-arrow)"
          strokeDasharray="7 8"
          strokeLinecap="butt"
          strokeWidth="3"
        />
        <text x="32" y="48" className="fill-primary text-[12px] font-semibold">
          P = {format(result.appliedShearN / 1000, 2)} kN
        </text>
        <text x="116" y="48" className="fill-primary text-[12px] font-semibold">
          M = {format(result.appliedMomentNm, 1)} N m
        </text>

        <FastenerPattern result={result} centerX={196} centerY={248} markerPrefix="rivet-group-mobile" radius={98} />
        <text x="66" y="380" className="fill-muted-foreground text-[12px]">
          radius = {format(result.groupRadiusMm, 1)} mm
        </text>
        <text x="210" y="380" className="fill-muted-foreground text-[12px]">
          {result.fastenerCount} fasteners
        </text>

        <text x="44" y="438" className="fill-foreground text-[15px] font-semibold">
          peak fastener vector sum
        </text>
        <path d="M 44 464 H 336" className="stroke-border" strokeLinecap="round" />
        <text x="44" y="494" className="fill-muted-foreground text-[12px]">
          direct + aligned moment
        </text>
        <text x="44" y="532" className="fill-foreground text-[24px] font-semibold">
          {format(maxKn, 2)} kN
        </text>
        <text x="44" y="562" className="fill-muted-foreground text-[12px]">
          Fd = {format(directKn, 2)} kN, Fm = {format(momentKn, 2)} kN
        </text>
        <text x="44" y="586" className="fill-muted-foreground text-[12px]">
          moment/direct = {momentRatio}
        </text>
      </svg>

      <div className="grid gap-4 text-sm sm:grid-cols-3">
        <Readout
          label="direct share"
          value={`${format(directKn, 2)} kN`}
          detail="same vertical component at each fastener"
        />
        <Readout
          label="moment share"
          value={`${format(momentKn, 2)} kN`}
          detail="tangential component from M r / sum r2"
        />
        <Readout
          label="pattern stiffness term"
          value={`${format(result.sumRadiusSquaredM2, 4)} m2`}
          detail="sum of squared fastener radii"
        />
      </div>
    </div>
  );
}
