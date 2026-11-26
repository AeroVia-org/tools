"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { useRef, useState } from "react";
import type { ThermalStressCalculatorResult } from "@packages/backend/tools/logic/thermal-stress";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function VectorArrow({
  x1,
  y1,
  x2,
  y2,
  strokeWidth,
  headLength,
  headWidth,
  stroke,
  strokeClassName,
  fill,
  fillClassName,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  strokeWidth: number;
  headLength: number;
  headWidth: number;
  stroke?: string;
  strokeClassName?: string;
  fill?: string;
  fillClassName?: string;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  const baseX = x2 - ux * headLength;
  const baseY = y2 - uy * headLength;
  const wing = headWidth / 2;

  return (
    <g>
      <line
        x1={x1}
        x2={baseX}
        y1={y1}
        y2={baseY}
        stroke={stroke}
        className={strokeClassName}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
      />
      <path
        d={`M ${x2} ${y2} L ${baseX + nx * wing} ${baseY + ny * wing} L ${baseX - nx * wing} ${baseY - ny * wing} Z`}
        fill={fill}
        className={fillClassName}
      />
    </g>
  );
}

export default function ThermalStressCalculatorVisualization({ result }: { result: ThermalStressCalculatorResult }) {
  const units = useToolUnits();
  const [activeRegion, setActiveRegion] = useState<"thermal" | "restraint" | "reaction" | null>(null);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wantsExpansion = result.freeThermalStrain >= 0;
  const stressLabel = result.stressSense === "none" ? "no reaction" : result.stressSense;
  const freeExtension = clamp(Math.abs(result.freeExpansionPerMeterMm) * 22, 12, 54);
  const actualExtension = clamp(Math.abs(result.actualExpansionPerMeterMm) * 22, 0, freeExtension);
  const preventedPercent =
    Math.abs(result.freeThermalStrain) < Number.EPSILON
      ? 0
      : clamp(Math.abs(result.preventedThermalStrain / result.freeThermalStrain) * 100, 0, 100);
  const baseLeft = 174;
  const baseRight = 504;
  const barY = 152;
  const barHeight = 42;
  const ghostLeft = wantsExpansion ? baseLeft - freeExtension : baseLeft + freeExtension;
  const ghostRight = wantsExpansion ? baseRight + freeExtension : baseRight - freeExtension;
  const actualLeft = wantsExpansion ? baseLeft - actualExtension : baseLeft + actualExtension;
  const actualRight = wantsExpansion ? baseRight + actualExtension : baseRight - actualExtension;
  const leftReactionEnd = wantsExpansion ? baseLeft + 66 : baseLeft - 66;
  const rightReactionEnd = wantsExpansion ? baseRight - 66 : baseRight + 66;
  const reactionScale = clamp(Math.log10(result.thermalForceMagnitudeN + 10) / 5, 0.35, 1);
  const reactionStroke = 3.5 + reactionScale * 2.5;
  const reactionHeadLength = 10 + reactionScale * 8;
  const activeCopy =
    activeRegion === "thermal"
      ? {
          label: "Thermal input",
          value: `${units.format(result.temperatureChangeK, "ΔK", 1)}`,
          detail: `${format(result.thermalExpansionMicroPerK, 1)} microstrain/K sets the free strain before restraint.`,
        }
      : activeRegion === "restraint"
        ? {
            label: "Restrained strain",
            value: `${format(result.preventedThermalStrain * 1e6, 0)} microstrain`,
            detail: `${format(preventedPercent, 0)}% of the free strain is converted into stress.`,
          }
        : activeRegion === "reaction"
          ? {
              label: "Reaction force",
              value: `${units.format(result.thermalForceMagnitudeN, "N", 0)}`,
              detail: `${units.format(result.thermalStressMagnitudeMpa, "MPa", 1)} ${stressLabel} across ${units.format(result.areaMm2, "mm2", 0)}.`,
            }
          : {
              label: "Thermal restraint",
              value: `${units.format(result.thermalStressMagnitudeMpa, "MPa", 1)} ${stressLabel}`,
              detail: "Inspect the heat input, restrained strain, or reaction force.",
            };

  const setTouchRegion = (region: "thermal" | "restraint" | "reaction") => {
    setActiveRegion(region);
    if (touchTimer.current) clearTimeout(touchTimer.current);
    touchTimer.current = setTimeout(() => setActiveRegion(null), 1600);
  };

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <svg
        aria-label="Restrained bar thermal stress diagram"
        className="hidden h-[350px] w-full min-w-0 sm:block"
        role="img"
        viewBox="0 0 720 350"
      >
        <defs>
          <linearGradient id="thermal-bar-fill" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.22" />
            <stop offset="50%" stopColor="var(--chart-4)" stopOpacity="0.38" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        <g aria-label="rigid end stops">
          <rect
            x="120"
            y="96"
            width="24"
            height="150"
            rx="4"
            className="fill-foreground/10 stroke-border"
            strokeWidth="2"
          />
          <rect
            x="534"
            y="96"
            width="24"
            height="150"
            rx="4"
            className="fill-foreground/10 stroke-border"
            strokeWidth="2"
          />
          <path
            d="M 112 104 L 84 132 M 112 140 L 84 168 M 112 176 L 84 204 M 112 212 L 84 240"
            className="stroke-border"
            strokeWidth="2"
          />
          <path
            d="M 566 104 L 594 132 M 566 140 L 594 168 M 566 176 L 594 204 M 566 212 L 594 240"
            className="stroke-border"
            strokeWidth="2"
          />
        </g>

        <g aria-label="free and actual thermal expansion">
          <rect
            x={Math.min(ghostLeft, ghostRight)}
            y={barY - 24}
            width={Math.abs(ghostRight - ghostLeft)}
            height={barHeight + 48}
            rx="10"
            className="stroke-secondary/45 fill-none"
            strokeDasharray="7 8"
            strokeWidth="3"
          />
          <rect
            x={Math.min(actualLeft, actualRight)}
            y={barY}
            width={Math.abs(actualRight - actualLeft)}
            height={barHeight}
            rx="8"
            fill="url(#thermal-bar-fill)"
            className="stroke-foreground"
            strokeWidth="2.5"
          />
          <rect
            x={baseLeft}
            y={barY}
            width={baseRight - baseLeft}
            height={barHeight}
            rx="8"
            className="fill-background/35 stroke-foreground/35"
            strokeWidth="1.5"
          />
          <text x="286" y="135" className="fill-muted-foreground text-[12px]">
            constrained member
          </text>
          <text x="258" y="242" className="fill-secondary text-[13px] font-semibold">
            free length change: {format(result.freeExpansionPerMeterMm, 2)} mm/m
          </text>
          <text x="258" y="264" className="fill-muted-foreground text-[12px]">
            actual length change: {format(result.actualExpansionPerMeterMm, 2)} mm/m
          </text>
        </g>

        <g aria-label="thermal input">
          {[236, 286, 336].map((x) => (
            <VectorArrow
              key={`heat-${x}`}
              x1={x}
              x2={x}
              y1={70}
              y2={120}
              stroke="var(--chart-4)"
              fill="var(--chart-4)"
              headLength={10}
              headWidth={9}
              strokeWidth={3}
            />
          ))}
          <text x="238" y="56" className="fill-muted-foreground text-[12px]">
            Delta T {units.format(result.temperatureChangeK, "ΔK", 1)}, alpha{" "}
            {format(result.thermalExpansionMicroPerK, 1)} microstrain/K
          </text>
        </g>

        <g aria-label="reaction forces">
          <VectorArrow
            x1={baseLeft}
            x2={leftReactionEnd}
            y1={barY + barHeight / 2}
            y2={barY + barHeight / 2}
            strokeClassName="stroke-primary"
            fillClassName="fill-primary"
            headLength={reactionHeadLength}
            headWidth={reactionHeadLength * 0.85}
            strokeWidth={reactionStroke}
          />
          <VectorArrow
            x1={baseRight}
            x2={rightReactionEnd}
            y1={barY + barHeight / 2}
            y2={barY + barHeight / 2}
            strokeClassName="stroke-primary"
            fillClassName="fill-primary"
            headLength={reactionHeadLength}
            headWidth={reactionHeadLength * 0.85}
            strokeWidth={reactionStroke}
          />
          <text x="126" y="288" className="fill-muted-foreground text-[12px]">
            restrained strain
          </text>
          <text x="126" y="314" className="fill-foreground text-[18px] font-semibold">
            {format(result.preventedThermalStrain * 1e6, 0)} microstrain
          </text>
          <text x="446" y="288" className="fill-muted-foreground text-[12px]">
            reaction force
          </text>
          <text x="446" y="314" className="fill-foreground text-[18px] font-semibold">
            {units.format(result.thermalForceMagnitudeN, "N", 0)}
          </text>
        </g>

        <g aria-label="constraint factor gauge">
          <line x1="616" x2="616" y1="94" y2="230" className="stroke-border" strokeLinecap="round" strokeWidth="8" />
          <line
            x1="616"
            x2="616"
            y1={230 - 136 * (preventedPercent / 100)}
            y2="230"
            className="stroke-secondary"
            strokeLinecap="round"
            strokeWidth="8"
          />
          <text x="636" y="106" className="fill-muted-foreground text-[12px]">
            restraint
          </text>
          <text x="636" y="132" className="fill-foreground text-[17px] font-semibold">
            {format(preventedPercent, 0)}%
          </text>
        </g>

        <rect
          x="210"
          y="42"
          width="190"
          height="92"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("thermal")}
          onPointerDown={() => setTouchRegion("thermal")}
          onPointerEnter={() => setActiveRegion("thermal")}
          onPointerLeave={() => setActiveRegion(null)}
        />
        <rect
          x={Math.min(ghostLeft, ghostRight) - 14}
          y={barY - 32}
          width={Math.abs(ghostRight - ghostLeft) + 28}
          height={barHeight + 64}
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("restraint")}
          onPointerDown={() => setTouchRegion("restraint")}
          onPointerEnter={() => setActiveRegion("restraint")}
          onPointerLeave={() => setActiveRegion(null)}
        />
        <rect
          x="96"
          y="252"
          width="500"
          height="78"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("reaction")}
          onPointerDown={() => setTouchRegion("reaction")}
          onPointerEnter={() => setActiveRegion("reaction")}
          onPointerLeave={() => setActiveRegion(null)}
        />
      </svg>

      <svg
        aria-label="Simplified restrained thermal stress diagram"
        className="block h-[300px] w-full min-w-0 sm:hidden"
        role="img"
        viewBox="0 0 390 300"
      >
        <defs>
          <linearGradient id="thermal-mobile-bar-fill" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.22" />
            <stop offset="50%" stopColor="var(--chart-4)" stopOpacity="0.38" />
            <stop offset="100%" stopColor="var(--chart-2)" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        <rect
          x="38"
          y="86"
          width="18"
          height="132"
          rx="4"
          className="fill-foreground/10 stroke-border"
          strokeWidth="2"
        />
        <rect
          x="334"
          y="86"
          width="18"
          height="132"
          rx="4"
          className="fill-foreground/10 stroke-border"
          strokeWidth="2"
        />
        <rect
          x="78"
          y="138"
          width="234"
          height="38"
          rx="8"
          fill="url(#thermal-mobile-bar-fill)"
          className="stroke-foreground"
          strokeWidth="2.5"
        />
        <rect
          x="70"
          y="126"
          width="250"
          height="62"
          rx="10"
          className="stroke-secondary/45 fill-none"
          strokeDasharray="6 7"
          strokeWidth="3"
        />
        <VectorArrow
          x1={162}
          x2={162}
          y1={58}
          y2={118}
          stroke="var(--chart-4)"
          fill="var(--chart-4)"
          headLength={10}
          headWidth={9}
          strokeWidth={3}
        />
        <VectorArrow
          x1={206}
          x2={206}
          y1={58}
          y2={118}
          stroke="var(--chart-4)"
          fill="var(--chart-4)"
          headLength={10}
          headWidth={9}
          strokeWidth={3}
        />
        <VectorArrow
          x1={78}
          x2={128}
          y1={157}
          y2={157}
          strokeClassName="stroke-primary"
          fillClassName="fill-primary"
          headLength={reactionHeadLength}
          headWidth={reactionHeadLength * 0.85}
          strokeWidth={reactionStroke}
        />
        <VectorArrow
          x1={312}
          x2={262}
          y1={157}
          y2={157}
          strokeClassName="stroke-primary"
          fillClassName="fill-primary"
          headLength={reactionHeadLength}
          headWidth={reactionHeadLength * 0.85}
          strokeWidth={reactionStroke}
        />
        <text x="88" y="46" className="fill-muted-foreground text-[12px]">
          Delta T {units.format(result.temperatureChangeK, "ΔK", 1)}
        </text>
        <text x="74" y="232" className="fill-muted-foreground text-[12px]">
          prevented strain
        </text>
        <text x="74" y="258" className="fill-foreground text-[17px] font-semibold">
          {format(result.preventedThermalStrain * 1e6, 0)} µε
        </text>
        <text x="236" y="232" className="fill-muted-foreground text-[12px]">
          reaction
        </text>
        <text x="236" y="258" className="fill-foreground text-[17px] font-semibold">
          {units.format(result.thermalForceMagnitudeN, "N", 0)}
        </text>
        <rect
          x="132"
          y="36"
          width="102"
          height="92"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("thermal")}
          onPointerDown={() => setTouchRegion("thermal")}
          onPointerEnter={() => setActiveRegion("thermal")}
          onPointerLeave={() => setActiveRegion(null)}
        />
        <rect
          x="58"
          y="118"
          width="274"
          height="78"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("restraint")}
          onPointerDown={() => setTouchRegion("restraint")}
          onPointerEnter={() => setActiveRegion("restraint")}
          onPointerLeave={() => setActiveRegion(null)}
        />
        <rect
          x="60"
          y="218"
          width="284"
          height="58"
          className="fill-transparent"
          role="button"
          tabIndex={0}
          onBlur={() => setActiveRegion(null)}
          onFocus={() => setActiveRegion("reaction")}
          onPointerDown={() => setTouchRegion("reaction")}
          onPointerEnter={() => setActiveRegion("reaction")}
          onPointerLeave={() => setActiveRegion(null)}
        />
      </svg>

      <div className="border-border/70 flex min-w-0 flex-col gap-1 border-t pt-4 text-sm">
        <p className="text-foreground font-semibold">{activeCopy.label}</p>
        <p className="text-foreground tabular-nums">{activeCopy.value}</p>
        <p className="text-muted-foreground text-xs leading-relaxed">{activeCopy.detail}</p>
      </div>

      <div className="border-border/70 grid gap-4 border-t pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <Readout
          label="Free strain"
          value={`${format(result.freeThermalStrain * 1e6, 0)} microstrain`}
          detail={`${format(result.freeExpansionPerMeterMm, 2)} mm/m free length change`}
        />
        <Readout
          label="Prevented strain"
          value={`${format(result.preventedThermalStrain * 1e6, 0)} microstrain`}
          detail={`${format(preventedPercent, 0)}% of free strain restrained`}
        />
        <Readout
          label="Stress state"
          value={`${units.format(result.thermalStressMagnitudeMpa, "MPa", 1)}`}
          detail={stressLabel}
        />
        <Readout
          label="Reaction force"
          value={`${units.format(result.thermalForceMagnitudeN, "N", 0)}`}
          detail={`${units.format(result.areaMm2, "mm2", 0)} section area`}
        />
      </div>
    </div>
  );
}

function Readout({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p className="text-foreground mt-1 font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}
