"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { useRef, useState } from "react";

import type { AircraftGlideRangeResult } from "@packages/backend/tools/logic/aircraft-glide-range";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

interface GlideTarget {
  fraction: number;
  tooltipLeft: number;
  tooltipTop: number;
}

export default function AircraftGlideRangeVisualization({ result }: { result: AircraftGlideRangeResult }) {
  const units = useToolUnits();
  const visualRef = useRef<HTMLDivElement>(null);
  const [hoveredTarget, setHoveredTarget] = useState<GlideTarget | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<GlideTarget | null>(null);
  const visualCenterX = 360;
  const startY = 70;
  const groundY = 282;
  const stillAirRangeM = result.altitudeM * result.liftToDragRatio;
  const windRangeRatio = result.glideRangeM / stillAirRangeM;
  const unscaledStillAirRun = clamp(result.liftToDragRatio * 32, 220, 520);
  const unscaledTouchdownRun = unscaledStillAirRun * windRangeRatio;
  const runScale = Math.min(1, 500 / Math.max(unscaledStillAirRun, unscaledTouchdownRun, 1));
  const touchdownRun = unscaledTouchdownRun * runScale;
  const startX = visualCenterX - touchdownRun / 2;
  const touchdownX = visualCenterX + touchdownRun / 2;
  const stillAirX = clamp(startX + unscaledStillAirRun * runScale, 56, 664);
  const hasWindShift = Math.abs(touchdownX - stillAirX) > 2;
  const pathAngleDeg = ((Math.atan2(groundY - startY, touchdownX - startX) * 180) / Math.PI).toFixed(3);
  const activeTarget = hoveredTarget ?? selectedTarget;
  const activeX = activeTarget ? startX + (touchdownX - startX) * activeTarget.fraction : null;
  const activeY = activeTarget ? startY + (groundY - startY) * activeTarget.fraction : null;

  const getTooltipPosition = (clientX?: number, clientY?: number) => {
    const visual = visualRef.current;
    if (!visual) return { left: 12, top: 12 };

    const bounds = visual.getBoundingClientRect();
    const tooltipWidth = Math.min(210, Math.max(0, bounds.width - 24));
    const tooltipHeight = 88;
    const availableTravel = Math.max(0, bounds.width - tooltipWidth - 24);
    const pointerX = clientX !== undefined && clientX > 0 ? clientX - bounds.left : bounds.width / 2;
    const pointerY = clientY !== undefined && clientY > 0 ? clientY - bounds.top : null;
    const position = clamp(pointerX / Math.max(1, bounds.width), 0, 1);
    return {
      left: 12 + position * availableTravel,
      top:
        pointerY === null
          ? clamp(bounds.height / 2 - tooltipHeight / 2, 12, bounds.height - tooltipHeight - 12)
          : clamp(pointerY + 14, 12, bounds.height - tooltipHeight - 12),
    };
  };

  const targetAtFraction = (fraction: number, clientX?: number, clientY?: number): GlideTarget => {
    const tooltipPosition = getTooltipPosition(clientX, clientY);
    return {
      fraction: clamp(fraction, 0, 1),
      tooltipLeft: tooltipPosition.left,
      tooltipTop: tooltipPosition.top,
    };
  };

  const targetFromPointer = (clientX?: number, clientY?: number) => {
    const visual = visualRef.current;
    if (!visual || clientX === undefined || clientY === undefined) return targetAtFraction(0.5);

    const bounds = visual.getBoundingClientRect();
    const pointerX = ((clientX - bounds.left) / Math.max(1, bounds.width)) * 720;
    const pointerY = ((clientY - bounds.top) / Math.max(1, bounds.height)) * 360;
    const pathX = touchdownX - startX;
    const pathY = groundY - startY;
    const fraction = ((pointerX - startX) * pathX + (pointerY - startY) * pathY) / (pathX ** 2 + pathY ** 2);

    return targetAtFraction(fraction, clientX, clientY);
  };

  const toggleTarget = (clientX?: number, clientY?: number) => {
    const target = targetFromPointer(clientX, clientY);
    setSelectedTarget((currentTarget) =>
      currentTarget && Math.abs(currentTarget.fraction - target.fraction) < 0.03 ? null : target,
    );
  };

  const inspectedDistanceKm = activeTarget ? result.glideRangeKm * activeTarget.fraction : 0;
  const inspectedAltitudeM = activeTarget ? result.altitudeM * (1 - activeTarget.fraction) : 0;
  const inspectedTimeMinutes = activeTarget ? (result.glideTimeS * activeTarget.fraction) / 60 : 0;

  return (
    <div className="min-w-0">
      <div ref={visualRef} className="relative min-w-0">
        <svg
          aria-label={
            hasWindShift
              ? "Interactive wind-adjusted glide profile with a separate dashed still-air path"
              : "Interactive still-air glide profile from altitude to touchdown"
          }
          className="block aspect-[720/360] h-auto w-full max-w-full min-w-0"
          role="img"
          viewBox="0 0 720 360"
        >
          <path
            d={`M ${startX} ${startY} L ${touchdownX} ${groundY} H ${startX} Z`}
            fill="var(--chart-1)"
            fillOpacity="0.07"
          />
          <line x1="54" x2="666" y1={groundY} y2={groundY} stroke="var(--border)" strokeWidth="3" />
          <line
            x1={startX}
            x2={startX}
            y1={startY}
            y2={groundY}
            stroke="var(--muted-foreground)"
            strokeDasharray="6 8"
            strokeOpacity="0.45"
            strokeWidth="2"
          />

          {hasWindShift && (
            <>
              <path
                d={`M ${startX} ${startY} L ${stillAirX} ${groundY}`}
                fill="none"
                stroke="var(--muted-foreground)"
                strokeDasharray="7 8"
                strokeOpacity="0.55"
                strokeWidth="2.5"
              />
              <line
                x1={Math.min(stillAirX, touchdownX)}
                x2={Math.max(stillAirX, touchdownX)}
                y1={groundY}
                y2={groundY}
                stroke="var(--chart-2)"
                strokeLinecap="round"
                strokeWidth="5"
              />
              <circle cx={stillAirX} cy={groundY} r="5" fill="var(--muted-foreground)" />
            </>
          )}

          <path
            d={`M ${startX} ${startY} L ${touchdownX} ${groundY}`}
            fill="none"
            stroke="var(--chart-1)"
            strokeLinecap="round"
            strokeWidth="5"
          />

          <g transform={`translate(${startX} ${startY}) rotate(${pathAngleDeg})`}>
            <path d="M -21 -3 L -6 -5 L 8 -4 L 22 0 L 8 4 L -6 5 L -21 3 Z" fill="var(--chart-4)" />
            <path d="M -4 0 L -12 -13 L -6 -13 L 5 0 L -6 13 L -12 13 Z" fill="var(--chart-4)" />
          </g>

          <line
            x1={Math.max(58, touchdownX - 36)}
            x2={Math.min(662, touchdownX + 36)}
            y1={groundY}
            y2={groundY}
            stroke="var(--foreground)"
            strokeLinecap="round"
            strokeWidth="9"
          />
          <line
            x1={Math.max(64, touchdownX - 28)}
            x2={Math.min(656, touchdownX + 28)}
            y1={groundY}
            y2={groundY}
            stroke="var(--background)"
            strokeDasharray="8 7"
            strokeWidth="2"
          />

          {activeX !== null && activeY !== null && (
            <>
              <line
                x1={activeX}
                x2={activeX}
                y1={activeY}
                y2={groundY}
                stroke="var(--chart-2)"
                strokeDasharray="5 6"
                strokeOpacity="0.65"
                strokeWidth="2"
              />
              <circle
                cx={activeX}
                cy={activeY}
                r="8"
                fill="var(--chart-2)"
                stroke="var(--background)"
                strokeWidth="3"
              />
            </>
          )}

          <rect
            aria-label="Inspect the glide path"
            aria-pressed={selectedTarget !== null}
            className="cursor-crosshair fill-transparent outline-none"
            height="360"
            role="button"
            tabIndex={0}
            width="720"
            x="0"
            y="0"
            onBlur={() => setHoveredTarget(null)}
            onClick={(event) => toggleTarget(event.clientX, event.clientY)}
            onFocus={() => setHoveredTarget(targetAtFraction(0.5))}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                const currentFraction = (hoveredTarget ?? selectedTarget)?.fraction ?? 0.5;
                const direction = event.key === "ArrowLeft" ? -0.05 : 0.05;
                setHoveredTarget(targetAtFraction(currentFraction + direction));
              }
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                const keyboardTarget = hoveredTarget ?? selectedTarget ?? targetAtFraction(0.5);
                setSelectedTarget((currentTarget) => (currentTarget ? null : keyboardTarget));
              }
            }}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") {
                setHoveredTarget(targetFromPointer(event.clientX, event.clientY));
              }
            }}
            onPointerLeave={() => setHoveredTarget(null)}
            onPointerMove={(event) => {
              if (event.pointerType === "mouse") {
                setHoveredTarget(targetFromPointer(event.clientX, event.clientY));
              }
            }}
            style={{ touchAction: "manipulation" }}
          />
        </svg>

        {activeTarget && activeY !== null && (
          <div
            className="border-border bg-card text-card-foreground pointer-events-none absolute z-10 w-[210px] max-w-[calc(100%_-_24px)] rounded-lg border px-3 py-2 text-xs shadow-md"
            style={{
              left: activeTarget.tooltipLeft,
              top: activeTarget.tooltipTop,
            }}
          >
            <p className="text-muted-foreground font-semibold tracking-[0.1em] uppercase">Glide point</p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums">
              {units.format(inspectedDistanceKm, "km", 2)} downrange
            </p>
            <div className="text-muted-foreground mt-1 grid grid-cols-2 gap-x-4">
              <span>Altitude</span>
              <span className="text-foreground text-right font-medium tabular-nums">
                {units.format(inspectedAltitudeM, "m", 0)}
              </span>
              <span>Elapsed</span>
              <span className="text-foreground text-right font-medium tabular-nums">
                {format(inspectedTimeMinutes)} min
              </span>
            </div>
          </div>
        )}
      </div>

      <p className="text-muted-foreground mt-2 text-center text-xs">
        Hover or tap the flight path to inspect the descent.
      </p>
    </div>
  );
}
