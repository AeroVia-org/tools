"use client";

import { useRef, useState } from "react";
import type { StressConcentrationResult } from "@packages/backend/tools/logic/stress-concentration-factor";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type ActiveRegion = "remote-load" | "notch" | "peak-stress";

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

function Arrow({
  x1,
  y1,
  x2,
  y2,
  className = "stroke-primary fill-primary",
  strokeWidth = 4,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  className?: string;
  strokeWidth?: number;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.max(Math.hypot(dx, dy), 1);
  const headLength = clamp(strokeWidth * 3, 10, Math.max(10, length * 0.34));
  const lineX2 = x2 - (dx / length) * headLength;
  const lineY2 = y2 - (dy / length) * headLength;

  return (
    <g className={className}>
      <line x1={x1} x2={lineX2} y1={y1} y2={lineY2} strokeLinecap="round" strokeWidth={strokeWidth} />
      <path d={arrowHeadPath(x1, y1, x2, y2, strokeWidth)} />
    </g>
  );
}

export default function Visualization({ result }: { result: StressConcentrationResult }) {
  const [activeRegion, setActiveRegion] = useState<ActiveRegion | null>(null);
  const touchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isEllipse = result.feature === "elliptical-hole-wide-plate";
  const rx = isEllipse ? 76 : 44;
  const ry = isEllipse ? clamp(76 / (result.aspectRatio ?? 1), 12, 76) : 44;
  const featureLabel = isEllipse ? "elliptical opening" : "circular opening";
  const activeData = activeRegion
    ? {
        "remote-load": {
          x: 48,
          y: 46,
          title: "Remote tension",
          lines: [`nominal ${format(result.nominalStressMpa, 1)} MPa`, "wide-plate far-field stress"],
        },
        notch: {
          x: 380,
          y: 80,
          title: "Geometry",
          lines: [featureLabel, `aspect ratio ${format(result.aspectRatio ?? 1, 2)}`],
        },
        "peak-stress": {
          x: 374,
          y: 202,
          title: "Peak elastic stress",
          lines: [
            `${format(result.peakStressMpa, 1)} MPa`,
            `Kt ${format(result.stressConcentrationFactor, 3)}`,
            `${format(result.stressIncreasePercent, 0)}% above nominal`,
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
        viewBox="0 0 640 340"
        className="block aspect-[640/340] h-auto w-full max-w-full min-w-0"
        role="img"
        aria-label="Stress concentration around a wide-plate opening"
      >
        <text x="36" y="32" className="fill-foreground text-[16px] font-semibold">
          Wide-plate stress flow
        </text>
        <text x="36" y="56" className="fill-muted-foreground text-[12px]">
          Remote tension is redistributed around the opening; the notch edge carries the peak elastic stress.
        </text>

        <rect
          x="94"
          y="92"
          width="452"
          height="160"
          rx="10"
          className="fill-background stroke-border"
          strokeWidth="3"
        />
        <g {...interactiveProps("remote-load")} opacity={isActive("remote-load") ? 1 : 0.35}>
          {[126, 174, 222].map((y) => (
            <g key={y}>
              <Arrow x1={28} x2={94} y1={y} y2={y} />
              <Arrow x1={612} x2={546} y1={y} y2={y} />
            </g>
          ))}
          <rect x="18" y="100" width="604" height="142" className="fill-transparent" />
        </g>

        <g {...interactiveProps("notch")} opacity={isActive("notch") ? 1 : 0.35}>
          <path
            d={`M ${320 - rx - 92} 124 C ${320 - rx - 36} 130 ${320 - rx - 24} 214 ${320 - rx - 92} 220`}
            className="stroke-secondary fill-none"
            strokeLinecap="round"
            strokeWidth="4"
          />
          <path
            d={`M ${320 + rx + 92} 124 C ${320 + rx + 36} 130 ${320 + rx + 24} 214 ${320 + rx + 92} 220`}
            className="stroke-secondary fill-none"
            strokeLinecap="round"
            strokeWidth="4"
          />
          <ellipse cx="320" cy="172" rx={rx} ry={ry} className="fill-card stroke-primary" strokeWidth="4" />
          <ellipse
            cx="320"
            cy="172"
            rx={rx + 12}
            ry={ry + 12}
            className="stroke-primary/30 fill-none"
            strokeWidth="2"
          />
          <ellipse
            cx="320"
            cy="172"
            rx={rx + 26}
            ry={ry + 24}
            className="stroke-primary/15 fill-none"
            strokeWidth="2"
          />
          <ellipse
            cx="320"
            cy="172"
            rx={rx + 44}
            ry={ry + 34}
            className="stroke-primary/10 fill-none"
            strokeWidth="2"
          />
        </g>

        <g {...interactiveProps("peak-stress")} opacity={isActive("peak-stress") ? 1 : 0.35}>
          <Arrow
            x1={320}
            x2={320}
            y1={244}
            y2={198 + ry * 0.46}
            className="stroke-destructive fill-destructive"
            strokeWidth={4}
          />
          <circle cx="320" cy={172 + ry} r="10" className="fill-destructive/20 stroke-destructive" strokeWidth="2.5" />
          <circle cx="320" cy={172 + ry} r="26" className="fill-transparent" />
        </g>

        <text x="116" y="282" className="fill-muted-foreground text-[12px]">
          nominal stress
        </text>
        <text x="452" y="282" className="fill-muted-foreground text-[12px]">
          local peak
        </text>

        {activeData && (
          <SvgTooltip x={activeData.x} y={activeData.y} title={activeData.title} lines={activeData.lines} />
        )}
      </svg>

      <p className="text-muted-foreground text-xs">Hover or tap the load arrows, opening, or peak-stress marker.</p>

      <div className="border-border/70 grid min-w-0 gap-4 border-t pt-5 text-sm sm:grid-cols-3">
        <Readout
          label="Kt multiplier"
          value={format(result.stressConcentrationFactor, 3)}
          detail="theoretical elastic factor"
        />
        <Readout
          label="Peak stress"
          value={`${format(result.peakStressMpa, 1)} MPa`}
          detail={`${format(result.stressIncreasePercent, 0)}% above nominal`}
        />
        <Readout label="Validity" value={featureLabel} detail={result.validityNote} />
      </div>
    </div>
  );
}

function SvgTooltip({ x, y, title, lines }: { x: number; y: number; title: string; lines: string[] }) {
  const width = 204;
  const height = 52 + lines.length * 18;
  const tooltipX = clamp(x, 18, 640 - width - 18);
  const tooltipY = clamp(y, 18, 340 - height - 18);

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
