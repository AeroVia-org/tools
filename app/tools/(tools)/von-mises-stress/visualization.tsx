"use client";

import { useRef, useState } from "react";
import type { VonMisesStressCalculatorResult } from "@packages/backend/tools/logic/von-mises-stress";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const formatMaybe = (value: number | null, unit = "", digits = 2) => {
  if (value === null) return "not available";
  return unit ? `${format(value, digits)} ${unit}` : format(value, digits);
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type ActiveRegion = "sigma-x" | "sigma-y" | "tau-xy" | "principal" | "yield-point";

function buildYieldEllipsePath(centerX: number, centerY: number, scale: number, plotLimit: number) {
  return Array.from({ length: 145 }, (_, index) => {
    const theta = (index / 144) * Math.PI * 2;
    const directionX = Math.cos(theta);
    const directionY = Math.sin(theta);
    const radius = 1 / Math.sqrt(directionX ** 2 - directionX * directionY + directionY ** 2);
    const x = centerX + (radius * directionX * scale) / plotLimit;
    const y = centerY - (radius * directionY * scale) / plotLimit;
    return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
}

function arrowHeadPath(x1: number, y1: number, x2: number, y2: number, strokeWidth: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.max(Math.hypot(dx, dy), 1);
  const unitX = dx / length;
  const unitY = dy / length;
  const headLength = clamp(strokeWidth * 3.1, 10, Math.max(10, length * 0.34));
  const halfWidth = headLength * 0.46;
  const baseX = x2 - unitX * headLength;
  const baseY = y2 - unitY * headLength;
  const normalX = -unitY;
  const normalY = unitX;

  return `M ${x2} ${y2} L ${baseX + normalX * halfWidth} ${baseY + normalY * halfWidth} L ${
    baseX - normalX * halfWidth
  } ${baseY - normalY * halfWidth} Z`;
}

function arrowLineEnd(x1: number, y1: number, x2: number, y2: number, strokeWidth: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.max(Math.hypot(dx, dy), 1);
  const headLength = clamp(strokeWidth * 3.1, 10, Math.max(10, length * 0.34));

  return {
    x: x2 - (dx / length) * headLength * 0.74,
    y: y2 - (dy / length) * headLength * 0.74,
  };
}

function StressArrow({
  x1,
  y1,
  x2,
  y2,
  tone = "primary",
  muted = false,
  strokeWidth = 4,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone?: "primary" | "secondary";
  muted?: boolean;
  strokeWidth?: number;
}) {
  const lineEnd = arrowLineEnd(x1, y1, x2, y2, strokeWidth);
  const toneClass =
    tone === "primary"
      ? muted
        ? "stroke-primary/40 fill-primary/40"
        : "stroke-primary fill-primary"
      : muted
        ? "stroke-secondary/40 fill-secondary/40"
        : "stroke-secondary fill-secondary";

  return (
    <g className={toneClass}>
      <line x1={x1} x2={lineEnd.x} y1={y1} y2={lineEnd.y} strokeLinecap="round" strokeWidth={strokeWidth} />
      <path d={arrowHeadPath(x1, y1, x2, y2, strokeWidth)} />
    </g>
  );
}

export default function VonMisesStressCalculatorVisualization({ result }: { result: VonMisesStressCalculatorResult }) {
  const [activeRegion, setActiveRegion] = useState<ActiveRegion | null>(null);
  const touchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stressScale = Math.max(Math.abs(result.sigmaXMpa), Math.abs(result.sigmaYMpa), Math.abs(result.tauXYMpa), 1);
  const xArrow = clamp((Math.abs(result.sigmaXMpa) / stressScale) * 72, 28, 78);
  const yArrow = clamp((Math.abs(result.sigmaYMpa) / stressScale) * 62, 24, 70);
  const shearArrow = clamp((Math.abs(result.tauXYMpa) / stressScale) * 58, 22, 62);
  const xTension = result.sigmaXMpa >= 0;
  const yTension = result.sigmaYMpa >= 0;
  const shearSign = result.tauXYMpa >= 0 ? 1 : -1;
  const elementCenter = { x: 360, y: 156 };
  const elementSize = 112;
  const elementLeft = elementCenter.x - elementSize / 2;
  const elementRight = elementCenter.x + elementSize / 2;
  const elementTop = elementCenter.y - elementSize / 2;
  const elementBottom = elementCenter.y + elementSize / 2;
  const principalRotation = clamp(result.principalAngleDeg, -60, 60);

  const plotCenter = { x: 360, y: 382 };
  const plotScale = 128;
  const plotLimit = Math.max(
    1.18,
    Math.abs(result.principalStress1Mpa / result.yieldStrengthMpa),
    Math.abs(result.principalStress2Mpa / result.yieldStrengthMpa),
  );
  const ellipsePath = buildYieldEllipsePath(plotCenter.x, plotCenter.y, plotScale, plotLimit);
  const pointX = plotCenter.x + (result.principalStress1Mpa / result.yieldStrengthMpa / plotLimit) * plotScale;
  const pointY = plotCenter.y - (result.principalStress2Mpa / result.yieldStrengthMpa / plotLimit) * plotScale;
  const limitLabel = `${format(plotLimit, 1)} Sy`;
  const stateLabel =
    result.yieldState === "elastic-margin"
      ? "inside yield surface"
      : result.yieldState === "at-yield"
        ? "on yield surface"
        : "outside yield surface";
  const tooltipData = activeRegion
    ? {
        "sigma-x": {
          x: elementRight + 46,
          y: elementCenter.y - 66,
          title: "Sigma x",
          lines: [
            `${format(result.sigmaXMpa, 1)} MPa`,
            result.sigmaXMpa >= 0 ? "tension on x faces" : "compression on x faces",
          ],
        },
        "sigma-y": {
          x: elementCenter.x + 40,
          y: elementTop - 34,
          title: "Sigma y",
          lines: [
            `${format(result.sigmaYMpa, 1)} MPa`,
            result.sigmaYMpa >= 0 ? "tension on y faces" : "compression on y faces",
          ],
        },
        "tau-xy": {
          x: elementLeft - 108,
          y: elementTop - 16,
          title: "Shear",
          lines: [
            `${format(result.tauXYMpa, 1)} MPa`,
            `max in-plane shear ${format(result.maxInPlaneShearMpa, 1)} MPa`,
          ],
        },
        principal: {
          x: elementCenter.x + 46,
          y: elementBottom + 22,
          title: "Principal axes",
          lines: [
            `theta ${format(result.principalAngleDeg, 1)} deg`,
            `s1 ${format(result.principalStress1Mpa, 1)} MPa`,
            `s2 ${format(result.principalStress2Mpa, 1)} MPa`,
          ],
        },
        "yield-point": {
          x: pointX + 22,
          y: pointY - 24,
          title: "Yield check",
          lines: [
            `sigma_v ${format(result.vonMisesStressMpa, 1)} MPa`,
            `${format(result.yieldUtilization * 100, 1)}% of Sy`,
            stateLabel,
          ],
        },
      }[activeRegion]
    : null;

  const setActive = (region: ActiveRegion) => {
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
    setActiveRegion(region);
  };

  const holdActive = (region: ActiveRegion) => {
    setActive(region);
    touchTimerRef.current = setTimeout(() => setActiveRegion(null), 2400);
  };

  const clearActive = () => {
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
    setActiveRegion(null);
  };

  const interactiveProps = (region: ActiveRegion) => ({
    className: "cursor-pointer outline-none",
    onBlur: clearActive,
    onFocus: () => setActive(region),
    onPointerDown: () => holdActive(region),
    onPointerEnter: () => setActive(region),
    onPointerLeave: clearActive,
    role: "button",
    tabIndex: 0,
  });

  const isActive = (region: ActiveRegion) => activeRegion === null || activeRegion === region;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <svg
        aria-label="Plane stress element resolving to a von Mises yield check"
        className="block aspect-[720/520] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 720 520"
      >
        <defs>
          <linearGradient id="von-mises-element-fill" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        <g aria-label="input stress state">
          <text x="64" y="46" className="fill-foreground text-[16px] font-semibold">
            Input stress state
          </text>
          <text x="64" y="70" className="fill-muted-foreground text-[12px]">
            Arrow length follows component magnitude; direction follows sign.
          </text>
          <rect
            x={elementLeft}
            y={elementTop}
            width={elementSize}
            height={elementSize}
            rx="10"
            fill="url(#von-mises-element-fill)"
            className="stroke-foreground"
            strokeWidth="2.5"
          />
          <rect
            x={elementLeft + 20}
            y={elementTop + 20}
            width={elementSize - 40}
            height={elementSize - 40}
            rx="6"
            className="stroke-border fill-none"
            strokeDasharray="5 7"
          />

          <g {...interactiveProps("sigma-x")} opacity={isActive("sigma-x") ? 1 : 0.35}>
            <StressArrow
              x1={xTension ? elementLeft - 10 : elementLeft - xArrow - 10}
              x2={xTension ? elementLeft - xArrow - 10 : elementLeft - 10}
              y1={elementCenter.y}
              y2={elementCenter.y}
            />
            <StressArrow
              x1={xTension ? elementRight + 10 : elementRight + xArrow + 10}
              x2={xTension ? elementRight + xArrow + 10 : elementRight + 10}
              y1={elementCenter.y}
              y2={elementCenter.y}
            />
            <line
              x1={elementLeft - 96}
              x2={elementRight + 96}
              y1={elementCenter.y}
              y2={elementCenter.y}
              className="stroke-transparent"
              strokeWidth="32"
            />
          </g>

          <g {...interactiveProps("sigma-y")} opacity={isActive("sigma-y") ? 1 : 0.35}>
            <StressArrow
              x1={elementCenter.x}
              x2={elementCenter.x}
              y1={yTension ? elementTop - 10 : elementTop - yArrow - 10}
              y2={yTension ? elementTop - yArrow - 10 : elementTop - 10}
            />
            <StressArrow
              x1={elementCenter.x}
              x2={elementCenter.x}
              y1={yTension ? elementBottom + 10 : elementBottom + yArrow + 10}
              y2={yTension ? elementBottom + yArrow + 10 : elementBottom + 10}
            />
            <line
              x1={elementCenter.x}
              x2={elementCenter.x}
              y1={elementTop - 90}
              y2={elementBottom + 90}
              className="stroke-transparent"
              strokeWidth="32"
            />
          </g>

          <g {...interactiveProps("tau-xy")} opacity={isActive("tau-xy") ? 1 : 0.35}>
            <StressArrow
              x1={elementLeft + 20}
              x2={elementLeft + 20 + shearSign * shearArrow}
              y1={elementTop - 18}
              y2={elementTop - 18}
              tone="secondary"
              strokeWidth={3.6}
            />
            <StressArrow
              x1={elementRight - 20}
              x2={elementRight - 20 - shearSign * shearArrow}
              y1={elementBottom + 18}
              y2={elementBottom + 18}
              tone="secondary"
              strokeWidth={3.6}
            />
            <StressArrow
              x1={elementRight + 18}
              x2={elementRight + 18}
              y1={elementTop + 20}
              y2={elementTop + 20 + shearSign * shearArrow}
              tone="secondary"
              strokeWidth={3.6}
            />
            <StressArrow
              x1={elementLeft - 18}
              x2={elementLeft - 18}
              y1={elementBottom - 20}
              y2={elementBottom - 20 - shearSign * shearArrow}
              tone="secondary"
              strokeWidth={3.6}
            />
            <rect
              x={elementLeft - 42}
              y={elementTop - 42}
              width={elementSize + 84}
              height={elementSize + 84}
              className="fill-transparent"
            />
          </g>

          <g {...interactiveProps("principal")} opacity={isActive("principal") ? 1 : 0.35}>
            <g transform={`rotate(${principalRotation} ${elementCenter.x} ${elementCenter.y})`}>
              <line
                x1={elementCenter.x - 70}
                x2={elementCenter.x + 70}
                y1={elementCenter.y}
                y2={elementCenter.y}
                className="stroke-accent-foreground"
                strokeDasharray="6 7"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
              <line
                x1={elementCenter.x}
                x2={elementCenter.x}
                y1={elementCenter.y - 70}
                y2={elementCenter.y + 70}
                className="stroke-accent-foreground"
                strokeDasharray="6 7"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
            </g>
            <circle cx={elementCenter.x} cy={elementCenter.y} r="78" className="fill-transparent" />
          </g>
        </g>

        <g aria-label="von Mises yield surface">
          <line x1="96" x2="624" y1="256" y2="256" className="stroke-border" strokeDasharray="6 8" />
          <text x="64" y="296" className="fill-foreground text-[16px] font-semibold">
            Principal-stress yield surface
          </text>
          <line
            x1={plotCenter.x - plotScale - 28}
            x2={plotCenter.x + plotScale + 28}
            y1={plotCenter.y}
            y2={plotCenter.y}
            className="stroke-border"
            strokeWidth="2"
          />
          <line
            x1={plotCenter.x}
            x2={plotCenter.x}
            y1={plotCenter.y - plotScale - 28}
            y2={plotCenter.y + plotScale + 28}
            className="stroke-border"
            strokeWidth="2"
          />
          <path d={ellipsePath} fill="var(--chart-1)" fillOpacity="0.08" stroke="var(--chart-1)" strokeWidth="3" />
          <g {...interactiveProps("yield-point")} opacity={isActive("yield-point") ? 1 : 0.35}>
            <line
              x1={plotCenter.x}
              x2={pointX}
              y1={plotCenter.y}
              y2={pointY}
              className={result.yieldState === "yield-exceeded" ? "stroke-destructive" : "stroke-secondary"}
              strokeDasharray="6 7"
              strokeLinecap="round"
              strokeWidth="2.5"
            />
            <circle
              cx={pointX}
              cy={pointY}
              fill="var(--background)"
              r="8"
              className={result.yieldState === "yield-exceeded" ? "stroke-destructive" : "stroke-secondary"}
              strokeWidth="4"
            />
            <circle cx={pointX} cy={pointY} r="24" className="fill-transparent" />
          </g>
          <text x={plotCenter.x + plotScale + 36} y={plotCenter.y + 4} className="fill-muted-foreground text-[12px]">
            s1 / Sy
          </text>
          <text x={plotCenter.x + 8} y={plotCenter.y - plotScale - 34} className="fill-muted-foreground text-[12px]">
            s2 / Sy
          </text>
          <text x={plotCenter.x - plotScale - 24} y={plotCenter.y + 22} className="fill-muted-foreground text-[11px]">
            -{limitLabel}
          </text>
          <text
            x={plotCenter.x + plotScale + 24}
            y={plotCenter.y + 22}
            textAnchor="end"
            className="fill-muted-foreground text-[11px]"
          >
            {limitLabel}
          </text>
        </g>

        {tooltipData && (
          <SvgTooltip x={tooltipData.x} y={tooltipData.y} title={tooltipData.title} lines={tooltipData.lines} />
        )}
      </svg>

      <p className="text-muted-foreground text-xs">Hover or tap the stress arrows and yield point for details.</p>

      <div className="border-border/70 grid gap-4 border-t pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <Readout
          label="yield surface"
          value={stateLabel}
          detail={`${format(result.reserveToYieldMpa, 1)} MPa reserve`}
        />
        <Readout label="safety factor" value={formatMaybe(result.safetyFactor, "", 2)} detail="Sy divided by sigma_v" />
        <Readout
          label="principal stresses"
          value={`${format(result.principalStress1Mpa, 1)} / ${format(result.principalStress2Mpa, 1)} MPa`}
          detail={`rotation ${format(result.principalAngleDeg, 1)} deg`}
        />
        <Readout
          label="max in-plane shear"
          value={`${format(result.maxInPlaneShearMpa, 1)} MPa`}
          detail="Mohr circle radius"
        />
      </div>
    </div>
  );
}

function SvgTooltip({ x, y, title, lines }: { x: number; y: number; title: string; lines: string[] }) {
  const width = 206;
  const height = 52 + lines.length * 18;
  const tooltipX = clamp(x, 20, 720 - width - 20);
  const tooltipY = clamp(y, 18, 520 - height - 18);

  return (
    <g transform={`translate(${tooltipX} ${tooltipY})`} pointerEvents="none">
      <rect
        width={width}
        height={height}
        rx="8"
        className="fill-background stroke-border"
        strokeWidth="1.5"
        filter="drop-shadow(0 8px 12px rgb(0 0 0 / 0.16))"
      />
      <text x="14" y="24" className="fill-foreground text-[13px] font-semibold">
        {title}
      </text>
      {lines.map((line, index) => (
        <text key={line} x="14" y={48 + index * 18} className="fill-muted-foreground text-[12px]">
          {line}
        </text>
      ))}
    </g>
  );
}

function Readout({
  label,
  value,
  detail,
  isDestructive = false,
}: {
  label: string;
  value: string;
  detail: string;
  isDestructive?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p
        className={
          isDestructive
            ? "text-destructive mt-1 font-semibold tabular-nums"
            : "text-foreground mt-1 font-semibold tabular-nums"
        }
      >
        {value}
      </p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}
