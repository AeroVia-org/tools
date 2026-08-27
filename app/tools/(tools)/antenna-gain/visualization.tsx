import type { ParabolicAntennaGainResult } from "@packages/backend/tools/logic/antenna-gain";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

export default function Visualization({ result }: { result: ParabolicAntennaGainResult }) {
  const apertureInWavelengths = result.diameterM / result.wavelengthM;
  const nullHalfAngleDeg = result.firstNullBeamwidthDeg / 2;
  const halfPowerHalfAngleDeg = result.halfPowerBeamwidthDeg / 2;
  const outerOffset = 90;
  const halfPowerOffset = outerOffset * Math.min(0.9, halfPowerHalfAngleDeg / nullHalfAngleDeg);
  const beamOriginX = 116;
  const beamEndX = 680;
  const centerY = 150;
  const dishTopY = 72;
  const dishBottomY = 228;
  const dishDepth = 34;
  const feedX = 148;
  const feedY = centerY;
  const effectiveAperturePercent = (result.effectiveApertureM2 / result.physicalApertureM2) * 100;

  return (
    <div className="grid min-w-0 gap-5">
      <svg
        viewBox="0 0 720 300"
        className="aspect-[12/5] h-auto w-full max-w-full min-w-0"
        role="img"
        aria-label={`Parabolic dish beam with ${format(result.halfPowerBeamwidthDeg)} degree half-power width and ${format(result.firstNullBeamwidthDeg)} degree first-null width`}
      >
        <defs>
          <linearGradient id="antenna-null-envelope" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="antenna-half-power-envelope" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.38" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.08" />
          </linearGradient>
          <ToolArrowMarker id="antenna-dimension-arrow" size="compact" className="fill-muted-foreground" />
        </defs>

        <path
          d={`M ${beamOriginX} ${centerY} L ${beamEndX} ${centerY - outerOffset} L ${beamEndX} ${centerY + outerOffset} Z`}
          fill="url(#antenna-null-envelope)"
        />
        <path
          d={`M ${beamOriginX} ${centerY} L ${beamEndX} ${centerY - halfPowerOffset} L ${beamEndX} ${centerY + halfPowerOffset} Z`}
          fill="url(#antenna-half-power-envelope)"
        />

        <line
          x1={beamOriginX}
          y1={centerY}
          x2={beamEndX}
          y2={centerY}
          className="stroke-muted-foreground"
          strokeDasharray="7 7"
          strokeWidth="1.5"
        />
        <line
          x1={beamOriginX}
          y1={centerY}
          x2={beamEndX}
          y2={centerY - halfPowerOffset}
          stroke="var(--chart-2)"
          strokeWidth="2"
        />
        <line
          x1={beamOriginX}
          y1={centerY}
          x2={beamEndX}
          y2={centerY + halfPowerOffset}
          stroke="var(--chart-2)"
          strokeWidth="2"
        />
        <line
          x1={beamOriginX}
          y1={centerY}
          x2={beamEndX}
          y2={centerY - outerOffset}
          stroke="var(--chart-1)"
          strokeWidth="2"
        />
        <line
          x1={beamOriginX}
          y1={centerY}
          x2={beamEndX}
          y2={centerY + outerOffset}
          stroke="var(--chart-1)"
          strokeWidth="2"
        />

        <path
          d={`M ${beamOriginX} ${dishTopY} Q ${beamOriginX + dishDepth} ${centerY} ${beamOriginX} ${dishBottomY}`}
          className="stroke-foreground fill-none"
          strokeLinecap="round"
          strokeWidth="8"
        />
        <path
          d={`M ${beamOriginX + 2} ${dishTopY + 9} Q ${beamOriginX + dishDepth - 3} ${centerY} ${beamOriginX + 2} ${dishBottomY - 9}`}
          className="stroke-primary fill-none"
          strokeLinecap="round"
          strokeWidth="3"
        />
        <line x1={beamOriginX + 6} y1={centerY} x2={feedX} y2={feedY} className="stroke-foreground" strokeWidth="2" />
        <circle cx={feedX} cy={feedY} r="7" className="fill-primary stroke-background" strokeWidth="2" />

        <ToolArrowLine
          fromX={72}
          fromY={dishTopY}
          toX={72}
          toY={dishBottomY}
          markerId="antenna-dimension-arrow"
          startMarkerId="antenna-dimension-arrow"
          size="compact"
          className="stroke-muted-foreground"
          strokeWidth="1.5"
        />
        <text
          x="58"
          y={centerY + 4}
          textAnchor="middle"
          className="fill-muted-foreground text-[22px] font-medium sm:text-[13px]"
        >
          D
        </text>

        <path
          d={`M 580 ${centerY - halfPowerOffset * 0.82} Q 610 ${centerY} 580 ${centerY + halfPowerOffset * 0.82}`}
          className="fill-none"
          stroke="var(--chart-2)"
          strokeWidth="3"
        />
        <path
          d={`M 620 ${centerY - outerOffset * 0.9} Q 662 ${centerY} 620 ${centerY + outerOffset * 0.9}`}
          className="fill-none"
          stroke="var(--chart-1)"
          strokeWidth="3"
        />

        <text
          x="594"
          y={centerY - 10}
          textAnchor="middle"
          fill="var(--chart-2)"
          className="text-[22px] font-semibold sm:text-[14px]"
        >
          θ3dB
        </text>
        <text
          x="643"
          y={centerY - 48}
          textAnchor="middle"
          fill="var(--chart-1)"
          className="text-[22px] font-semibold sm:text-[14px]"
        >
          θnull
        </text>
      </svg>

      <p className="text-muted-foreground -mt-2 text-xs">
        Angular spread is enlarged for readability; the calculated widths appear below.
      </p>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
        <span className="text-muted-foreground">
          <span className="mr-2 inline-block h-0.5 w-5 align-middle" style={{ backgroundColor: "var(--chart-2)" }} />
          Half-power: {format(result.halfPowerBeamwidthDeg)} deg
        </span>
        <span className="text-muted-foreground">
          <span className="mr-2 inline-block h-0.5 w-5 align-middle" style={{ backgroundColor: "var(--chart-1)" }} />
          First null: {format(result.firstNullBeamwidthDeg)} deg
        </span>
      </div>

      <div className="grid min-w-0 gap-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
        <Readout
          label="Aperture diameter"
          value={`${format(result.diameterM)} m`}
          detail={`${format(apertureInWavelengths, 1)} wavelengths`}
        />
        <Readout
          label="Effective aperture"
          value={`${format(result.effectiveApertureM2, 3)} m²`}
          detail={`${format(effectiveAperturePercent, 0)}% of ${format(result.physicalApertureM2, 3)} m²`}
        />
        <Readout
          label="Wavelength"
          value={`${format(result.wavelengthM, 4)} m`}
          detail={`${format(result.frequencyGHz, 3)} GHz carrier`}
        />
        <Readout
          label="Far field begins"
          value={`${format(result.farFieldDistanceM, 1)} m`}
          detail="2D² / wavelength estimate"
        />
      </div>
    </div>
  );
}

function Readout({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="text-foreground mt-1 font-semibold break-words tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs">{detail}</p>
    </div>
  );
}
