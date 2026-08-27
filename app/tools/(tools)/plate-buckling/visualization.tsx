"use client";

import { useRef, useState } from "react";
import {
  calculatePlateBucklingCalculator,
  type PlateBucklingCalculatorResult,
} from "@packages/backend/tools/logic/plate-buckling";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type ActiveRegion = "compression" | "mode" | "sensitivity";

function buildSensitivityPath(
  result: PlateBucklingCalculatorResult,
  plot: { x: number; y: number; width: number; height: number },
) {
  const maxRatio = Math.max(result.thicknessToWidthRatio * 1.8, 0.03);
  const maxStress = calculatePlateBucklingCalculator({
    bucklingCoefficient: result.bucklingCoefficient,
    elasticModulusGpa: result.elasticModulusGpa,
    poissonRatio: result.poissonRatio,
    thicknessMm: maxRatio * result.plateWidthMm,
    plateWidthMm: result.plateWidthMm,
  }).criticalStressMpa;

  return Array.from({ length: 54 }, (_, index) => {
    const ratio = Math.max(maxRatio * (index / 53), maxRatio / 120);
    const stress = calculatePlateBucklingCalculator({
      bucklingCoefficient: result.bucklingCoefficient,
      elasticModulusGpa: result.elasticModulusGpa,
      poissonRatio: result.poissonRatio,
      thicknessMm: ratio * result.plateWidthMm,
      plateWidthMm: result.plateWidthMm,
    }).criticalStressMpa;
    const x = plot.x + (ratio / maxRatio) * plot.width;
    const y = plot.y + plot.height - (stress / maxStress) * plot.height;
    return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
}

function currentPoint(
  result: PlateBucklingCalculatorResult,
  plot: { x: number; y: number; width: number; height: number },
) {
  const maxRatio = Math.max(result.thicknessToWidthRatio * 1.8, 0.03);
  const maxStress = calculatePlateBucklingCalculator({
    bucklingCoefficient: result.bucklingCoefficient,
    elasticModulusGpa: result.elasticModulusGpa,
    poissonRatio: result.poissonRatio,
    thicknessMm: maxRatio * result.plateWidthMm,
    plateWidthMm: result.plateWidthMm,
  }).criticalStressMpa;

  return {
    x: plot.x + (result.thicknessToWidthRatio / maxRatio) * plot.width,
    y: plot.y + plot.height - (result.criticalStressMpa / maxStress) * plot.height,
  };
}

function arrowHeadPath(x1: number, y1: number, x2: number, y2: number, strokeWidth: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.max(Math.hypot(dx, dy), 1);
  const unitX = dx / length;
  const unitY = dy / length;
  const headLength = clamp(strokeWidth * 3, 10, Math.max(10, length * 0.34));
  const halfWidth = headLength * 0.46;
  const baseX = x2 - unitX * headLength;
  const baseY = y2 - unitY * headLength;
  const normalX = -unitY;
  const normalY = unitX;

  return `M ${x2} ${y2} L ${baseX + normalX * halfWidth} ${baseY + normalY * halfWidth} L ${
    baseX - normalX * halfWidth
  } ${baseY - normalY * halfWidth} Z`;
}

function Arrow({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const strokeWidth = 4.5;
  const dx = x2 - x1;
  const length = Math.max(Math.abs(dx), 1);
  const headLength = clamp(strokeWidth * 3, 10, Math.max(10, length * 0.34));
  const lineX2 = x2 - Math.sign(dx) * headLength;

  return (
    <g className="stroke-primary fill-primary">
      <line x1={x1} x2={lineX2} y1={y} y2={y} strokeLinecap="round" strokeWidth={strokeWidth} />
      <path d={arrowHeadPath(x1, y, x2, y, strokeWidth)} />
    </g>
  );
}

export default function PlateBucklingCalculatorVisualization({ result }: { result: PlateBucklingCalculatorResult }) {
  const [activeRegion, setActiveRegion] = useState<ActiveRegion | null>(null);
  const touchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buckleAmplitude = clamp(result.slendernessRatio * 0.62, 22, 58);
  const plateWidthPx = 330;
  const plateHeightPx = clamp(plateWidthPx / clamp(result.slendernessRatio / 10, 2.5, 8), 44, 104);
  const plot = { x: 116, y: 366, width: 488, height: 122 };
  const curvePath = buildSensitivityPath(result, plot);
  const current = currentPoint(result, plot);
  const activeData = activeRegion
    ? {
        compression: {
          x: 62,
          y: 104,
          title: "Compression",
          lines: [`line load ${format(result.criticalLoadNPerMm, 1)} N/mm`, "edges drive the local mode"],
        },
        mode: {
          x: 438,
          y: 114,
          title: "Buckling mode",
          lines: [`sigma cr ${format(result.criticalStressMpa, 1)} MPa`, `k ${format(result.bucklingCoefficient, 2)}`],
        },
        sensitivity: {
          x: current.x + 22,
          y: current.y - 18,
          title: "Thickness effect",
          lines: [`t / b ${format(result.thicknessToWidthRatio, 4)}`, "stress follows (t / b)^2"],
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
        aria-label="Compressed thin plate buckling mode and thickness sensitivity"
        className="block aspect-[720/560] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 720 560"
      >
        <defs>
          <linearGradient id="plate-buckling-panel-fill" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.12" />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        <text x="54" y="48" className="fill-foreground text-[16px] font-semibold">
          Supported panel under compression
        </text>
        <text x="54" y="72" className="fill-muted-foreground text-[12px]">
          The current geometry is drawn as a slender strip, then checked against the elastic critical stress.
        </text>

        <g {...interactiveProps("mode")} opacity={isActive("mode") ? 1 : 0.35}>
          <path
            d={`M 150 178 C 220 ${178 - buckleAmplitude}, 292 ${178 + buckleAmplitude}, 360 178 S 496 ${
              178 - buckleAmplitude * 0.42
            }, 534 178`}
            className="stroke-secondary fill-none"
            strokeLinecap="round"
            strokeWidth="5"
          />
          <rect
            x="195"
            y={178 - plateHeightPx / 2}
            width={plateWidthPx}
            height={plateHeightPx}
            rx="8"
            fill="url(#plate-buckling-panel-fill)"
            className="stroke-foreground"
            strokeWidth="2.5"
          />
          <line x1="195" x2="525" y1={178 - plateHeightPx / 2} y2={178 - plateHeightPx / 2} className="stroke-border" />
          <line x1="195" x2="525" y1={178 + plateHeightPx / 2} y2={178 + plateHeightPx / 2} className="stroke-border" />
          <path
            d={`M 195 ${178 - plateHeightPx / 2 - 12} V ${178 + plateHeightPx / 2 + 12} M 525 ${
              178 - plateHeightPx / 2 - 12
            } V ${178 + plateHeightPx / 2 + 12}`}
            className="stroke-muted-foreground"
            strokeDasharray="6 8"
            strokeLinecap="round"
            strokeWidth="2"
          />
          <rect x="140" y="106" width="430" height="154" className="fill-transparent" />
        </g>

        <g {...interactiveProps("compression")} opacity={isActive("compression") ? 1 : 0.35}>
          {[142, 178, 214].map((y) => (
            <g key={y}>
              <Arrow x1={78} x2={184} y={y} />
              <Arrow x1={642} x2={536} y={y} />
            </g>
          ))}
          <rect x="60" y="116" width="600" height="126" className="fill-transparent" />
        </g>

        <line x1="195" x2="525" y1="284" y2="284" className="stroke-border" strokeWidth="2" />
        <line x1="195" x2="195" y1="274" y2="294" className="stroke-border" strokeWidth="2" />
        <line x1="525" x2="525" y1="274" y2="294" className="stroke-border" strokeWidth="2" />
        <text x="304" y="310" className="fill-muted-foreground text-[12px]">
          width b = {format(result.plateWidthMm, 1)} mm
        </text>
        <line x1="548" x2="586" y1={178 - plateHeightPx / 2} y2={178 - plateHeightPx / 2} className="stroke-border" />
        <line x1="548" x2="586" y1={178 + plateHeightPx / 2} y2={178 + plateHeightPx / 2} className="stroke-border" />
        <line
          x1="570"
          x2="570"
          y1={178 - plateHeightPx / 2}
          y2={178 + plateHeightPx / 2}
          className="stroke-border"
          strokeWidth="2"
        />
        <text x="590" y="182" className="fill-muted-foreground text-[12px]">
          t = {format(result.thicknessMm, 2)} mm
        </text>

        <line x1="72" x2="648" y1="338" y2="338" className="stroke-border" strokeDasharray="6 8" />
        <text x="54" y="360" className="fill-foreground text-[16px] font-semibold">
          Thickness sensitivity
        </text>
        <g {...interactiveProps("sensitivity")} opacity={isActive("sensitivity") ? 1 : 0.35}>
          <line
            x1={plot.x}
            x2={plot.x + plot.width}
            y1={plot.y + plot.height}
            y2={plot.y + plot.height}
            className="stroke-border"
            strokeWidth="2"
          />
          <line
            x1={plot.x}
            x2={plot.x}
            y1={plot.y}
            y2={plot.y + plot.height}
            className="stroke-border"
            strokeWidth="2"
          />
          <path d={curvePath} className="stroke-primary fill-none" strokeLinecap="round" strokeWidth="4" />
          <path
            d={`M ${current.x.toFixed(1)} ${plot.y + plot.height} V ${current.y.toFixed(1)}`}
            className="stroke-secondary"
            strokeDasharray="5 7"
            strokeWidth="2"
          />
          <circle
            cx={current.x}
            cy={current.y}
            r="7"
            fill="var(--background)"
            className="stroke-secondary"
            strokeWidth="4"
          />
          <rect
            x={plot.x - 20}
            y={plot.y - 28}
            width={plot.width + 40}
            height={plot.height + 58}
            className="fill-transparent"
          />
        </g>
        <text x={plot.x} y={plot.y + plot.height + 30} className="fill-muted-foreground text-[12px]">
          lower t / b
        </text>
        <text
          x={plot.x + plot.width}
          y={plot.y + plot.height + 30}
          textAnchor="end"
          className="fill-muted-foreground text-[12px]"
        >
          higher t / b
        </text>

        {activeData && (
          <SvgTooltip x={activeData.x} y={activeData.y} title={activeData.title} lines={activeData.lines} />
        )}
      </svg>

      <p className="text-muted-foreground text-xs">
        Hover or tap the compression arrows, buckled plate, or curve marker.
      </p>

      <div className="border-border/70 grid gap-4 border-t pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <Readout
          label="coefficient"
          value={format(result.bucklingCoefficient, 2)}
          detail={result.coefficientInterpretation}
        />
        <Readout label="slenderness" value={format(result.slendernessRatio, 1)} detail="width divided by thickness" />
        <Readout
          label="plate rigidity"
          value={`${format(result.plateFlexuralRigidityNm, 2)} N m`}
          detail="Kirchhoff plate rigidity D"
        />
        <Readout
          label="line load"
          value={`${format(result.criticalLoadNPerMm, 1)} N/mm`}
          detail="sigma cr times thickness"
        />
      </div>
    </div>
  );
}

function SvgTooltip({ x, y, title, lines }: { x: number; y: number; title: string; lines: string[] }) {
  const width = 206;
  const height = 52 + lines.length * 18;
  const tooltipX = clamp(x, 18, 720 - width - 18);
  const tooltipY = clamp(y, 18, 560 - height - 18);

  return (
    <g transform={`translate(${tooltipX} ${tooltipY})`} pointerEvents="none">
      <rect width={width} height={height} rx="8" className="fill-background stroke-border" strokeWidth="1.5" />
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

function Readout({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p className="text-foreground mt-1 font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}
