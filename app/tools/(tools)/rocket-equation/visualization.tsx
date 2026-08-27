"use client";

import type { RocketEquationResult } from "@packages/backend/tools/logic/rocket-equation";
import { ToolArrowMarker } from "../../components/tool-arrow";

interface RocketEquationVisualizationProps {
  result: RocketEquationResult;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function format(value: number, digits = 1) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

const bodyPath =
  "M 54 10 C 79 42 92 88 92 146 L 92 288 C 92 318 76 338 54 338 C 32 338 16 318 16 288 L 16 146 C 16 88 29 42 54 10 Z";

export function RocketEquationVisualization({ result }: RocketEquationVisualizationProps) {
  const propellantFraction = clamp(result.propellantMassFraction, 0, 1);
  const remainingFraction = 1 - propellantFraction;
  const plumeLength = 90 + clamp(result.exhaustVelocity / 4_500, 0, 1) * 56;
  const arrowLength = 150 + clamp(result.deltaV / 9_500, 0, 1) * 72;

  return (
    <div className="min-w-0">
      <svg
        aria-label="Rocket equation burn sequence visualization"
        className="hidden aspect-[1.55] h-auto w-full max-w-full min-w-0 sm:block"
        role="img"
        viewBox="0 0 720 464"
      >
        <defs>
          <linearGradient id="rocket-propellant" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.94" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.84" />
          </linearGradient>
          <radialGradient id="rocket-plume" cx="86%" cy="50%" r="76%">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.7" />
            <stop offset="70%" stopColor="var(--chart-1)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
          </radialGradient>
          <clipPath id="wet-rocket-body">
            <path d={bodyPath} />
          </clipPath>
          <clipPath id="dry-rocket-body">
            <path d={bodyPath} />
          </clipPath>
          <ToolArrowMarker id="delta-v-arrow" fill="var(--chart-1)" />
        </defs>

        <RocketVehicle
          clipId="wet-rocket-body"
          fillFraction={1}
          label="before burn"
          mass={`${format(result.initialMass, 0)} kg wet`}
          transform="translate(116 70)"
        />

        <g aria-label="exhaust and velocity gain" transform="translate(296 112)">
          <path
            d={`M 128 198 C ${92 - plumeLength * 0.3} 166 ${92 - plumeLength} 178 10 198 C ${
              92 - plumeLength
            } 218 ${92 - plumeLength * 0.3} 230 128 206 Z`}
            fill="url(#rocket-plume)"
          />
          <path
            d={`M 72 76 C ${72 + arrowLength * 0.34} 54 ${72 + arrowLength * 0.66} 54 ${72 + arrowLength} 76`}
            className="stroke-primary fill-none"
            markerEnd="url(#delta-v-arrow)"
            strokeLinecap="butt"
            strokeWidth="4"
          />
          <text x="80" y="30" className="fill-muted-foreground text-[16px]">
            ideal velocity gain
          </text>
          <text x="80" y="56" className="fill-foreground text-[22px] font-semibold">
            {format(result.deltaV / 1000, 3)} km/s
          </text>
          <text x="34" y="270" className="fill-muted-foreground text-[16px]">
            expelled propellant
          </text>
          <text x="34" y="296" className="fill-foreground text-[22px] font-semibold">
            {format(result.propellantMass, 0)} kg
          </text>
        </g>

        <RocketVehicle
          clipId="dry-rocket-body"
          fillFraction={remainingFraction}
          label="after burn"
          mass={`${format(result.finalMass, 0)} kg dry`}
          transform="translate(530 96)"
        />
      </svg>

      <div className="grid gap-4 sm:hidden">
        <MobileBurnStep
          title="Before burn"
          value={`${format(result.initialMass, 0)} kg wet`}
          detail="Vehicle plus propellant at ignition."
          fillFraction={1}
        />
        <div className="border-border/70 rounded-lg border p-4">
          <p className="text-muted-foreground text-sm">Expelled propellant</p>
          <p className="text-foreground mt-1 text-2xl font-semibold tabular-nums">
            {format(result.propellantMass, 0)} kg
          </p>
          <p className="text-muted-foreground mt-2 text-sm">
            Exhaust leaves backward at {format(result.exhaustVelocity, 0)} m/s.
          </p>
        </div>
        <MobileBurnStep
          title="After burn"
          value={`${format(result.finalMass, 0)} kg dry`}
          detail={`Remaining vehicle has gained ${format(result.deltaV / 1000, 3)} km/s ideal delta-v.`}
          fillFraction={remainingFraction}
        />
      </div>

      <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
        <Readout
          label="Propellant fraction"
          value={`${format(propellantFraction * 100, 1)}%`}
          detail="share of wet mass thrown backward"
        />
        <Readout
          label="Exhaust velocity"
          value={`${format(result.exhaustVelocity, 0)} m/s`}
          detail={`from ${format(result.specificImpulse, 1)} s Isp`}
        />
        <Readout
          label="Log term"
          value={format(Math.log(result.massRatio), 3)}
          detail="natural log of wet-to-dry mass"
        />
      </div>
    </div>
  );
}

function RocketVehicle({
  clipId,
  fillFraction,
  label,
  mass,
  transform,
}: {
  clipId: string;
  fillFraction: number;
  label: string;
  mass: string;
  transform: string;
}) {
  const propellantTop = 338 - 328 * fillFraction;

  return (
    <g aria-label={`${label} vehicle`} transform={transform}>
      <text x="54" y="-26" textAnchor="middle" className="fill-muted-foreground text-[16px]">
        {label}
      </text>
      <text x="54" y="0" textAnchor="middle" className="fill-foreground text-[22px] font-semibold">
        {mass}
      </text>
      {/* Falcon 9 is about 70 m tall and 3.7 m wide, roughly 19:1. This drawing keeps that tall rocket feel while widening it enough to carry the mass-fill state legibly. */}
      <path d={bodyPath} className="fill-background stroke-foreground" strokeWidth="3" />
      <rect
        x="16"
        y={propellantTop}
        width="76"
        height={338 - propellantTop}
        fill="url(#rocket-propellant)"
        clipPath={`url(#${clipId})`}
      />
      <path d="M16 276 L-10 336 L16 318 Z" className="fill-background stroke-foreground" strokeWidth="3" />
      <path d="M92 276 L118 336 L92 318 Z" className="fill-background stroke-foreground" strokeWidth="3" />
      <path d="M36 338 L24 382 L84 382 L72 338 Z" className="fill-background stroke-foreground" strokeWidth="3" />
      <path d={bodyPath} className="stroke-foreground fill-none" strokeWidth="3" />
    </g>
  );
}

function MobileBurnStep({
  title,
  value,
  detail,
  fillFraction,
}: {
  title: string;
  value: string;
  detail: string;
  fillFraction: number;
}) {
  const clipId = `mobile-${title.replaceAll(" ", "-").toLowerCase()}`;
  const propellantTop = 114 - 110 * fillFraction;

  return (
    <div className="border-border/70 grid grid-cols-[70px_minmax(0,1fr)] gap-4 rounded-lg border p-4">
      <svg aria-hidden="true" className="h-32 w-full" viewBox="0 0 70 136">
        <defs>
          <linearGradient id={`${clipId}-propellant`} x1="0" x2="0" y1="1" y2="0">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.94" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.84" />
          </linearGradient>
          <clipPath id={`${clipId}-body`}>
            <path d="M35 4 C50 24 58 50 58 84 L58 106 C58 122 48 132 35 132 C22 132 12 122 12 106 L12 84 C12 50 20 24 35 4 Z" />
          </clipPath>
        </defs>
        <path
          d="M35 4 C50 24 58 50 58 84 L58 106 C58 122 48 132 35 132 C22 132 12 122 12 106 L12 84 C12 50 20 24 35 4 Z"
          className="fill-background stroke-foreground"
          strokeWidth="3"
        />
        <rect
          x="12"
          y={propellantTop}
          width="46"
          height={132 - propellantTop}
          fill={`url(#${clipId}-propellant)`}
          clipPath={`url(#${clipId}-body)`}
        />
        <path d="M12 104 L2 130 L12 121 Z" className="fill-background stroke-foreground" strokeWidth="3" />
        <path d="M58 104 L68 130 L58 121 Z" className="fill-background stroke-foreground" strokeWidth="3" />
        <path
          d="M35 4 C50 24 58 50 58 84 L58 106 C58 122 48 132 35 132 C22 132 12 122 12 106 L12 84 C12 50 20 24 35 4 Z"
          className="stroke-foreground fill-none"
          strokeWidth="3"
        />
      </svg>
      <div className="min-w-0 self-center">
        <p className="text-muted-foreground text-sm">{title}</p>
        <p className="text-foreground mt-1 text-2xl font-semibold tabular-nums">{value}</p>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{detail}</p>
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
