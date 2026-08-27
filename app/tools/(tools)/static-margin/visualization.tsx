"use client";

import { useRef, useState } from "react";

import type { StaticMarginCalculatorResult } from "@packages/backend/tools/logic/static-margin";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

type StationId = "cg" | "np";

interface StationTarget {
  markerX: number;
  snappedId: StationId | null;
  stationM: number;
  tooltipLeft: string;
  tooltipTop: string;
}

const AXIS_START_X = 70;
const AXIS_END_X = 570;
const AXIS_Y = 154;
const SNAP_RADIUS = 58;
const VIEWBOX_WIDTH = 640;
const VIEWBOX_HEIGHT = 300;

export default function StaticMarginCalculatorVisualization({ result }: { result: StaticMarginCalculatorResult }) {
  const visualRef = useRef<HTMLDivElement>(null);
  const [hoveredTarget, setHoveredTarget] = useState<StationTarget | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<StationTarget | null>(null);
  const stationSpacingM = Math.abs(result.cgToNeutralPointM);
  const domainSpanM = Math.max(result.referenceLengthM, stationSpacingM * 2.5);
  const domainCenterM = (result.centerOfGravityM + result.neutralPointM) / 2;
  const domainStartM = domainCenterM - domainSpanM / 2;
  const stationToX = (stationM: number) => AXIS_START_X + ((stationM - domainStartM) / domainSpanM) * 500;
  const xToStation = (x: number) => domainStartM + ((x - AXIS_START_X) / 500) * domainSpanM;
  const cgX = stationToX(result.centerOfGravityM);
  const neutralPointX = stationToX(result.neutralPointM);
  const referenceStartX = stationToX(domainCenterM - result.referenceLengthM / 2);
  const referenceEndX = stationToX(domainCenterM + result.referenceLengthM / 2);
  const stable = result.stabilityState === "stable";
  const neutral = result.stabilityState === "neutral";
  const marginColor = neutral ? "var(--muted-foreground)" : stable ? "var(--success)" : "var(--destructive)";
  const activeTarget = hoveredTarget ?? selectedTarget;
  const stations = {
    cg: { label: "Center of gravity", shortLabel: "CG", value: result.centerOfGravityM, x: cgX },
    np: { label: "Neutral point", shortLabel: "NP", value: result.neutralPointM, x: neutralPointX },
  } satisfies Record<StationId, { label: string; shortLabel: string; value: number; x: number }>;
  const activeStation = activeTarget?.snappedId ? stations[activeTarget.snappedId] : null;

  const getTooltipPosition = (clientX?: number, clientY?: number) => {
    const visual = visualRef.current;
    if (!visual) return { tooltipLeft: "12px", tooltipTop: "12px" };

    const bounds = visual.getBoundingClientRect();
    const pointerX = clientX && clientX > 0 ? clientX - bounds.left : bounds.width / 2;
    const pointerY = clientY && clientY > 0 ? clientY - bounds.top : bounds.height / 2;
    const horizontalPosition = Math.max(0, Math.min(1, pointerX / Math.max(1, bounds.width)));
    const verticalPosition = Math.max(0, Math.min(1, pointerY / Math.max(1, bounds.height)));

    return {
      tooltipLeft: `clamp(12px, calc(${horizontalPosition * 100}% + 14px), calc(100% - 222px))`,
      tooltipTop: `clamp(12px, calc(${verticalPosition * 100}% + 14px), calc(100% - 100px))`,
    };
  };

  const targetAtMarkerX = (markerX: number, clientX?: number, clientY?: number): StationTarget => {
    const clampedX = Math.max(AXIS_START_X, Math.min(AXIS_END_X, markerX));
    const nearestStation = (Object.keys(stations) as StationId[])
      .map((id) => ({ id, distance: Math.abs(stations[id].x - clampedX) }))
      .sort((a, b) => a.distance - b.distance)[0];
    const snappedId = nearestStation && nearestStation.distance <= SNAP_RADIUS ? nearestStation.id : null;
    const snappedX = snappedId ? stations[snappedId].x : clampedX;
    const tooltipPosition = getTooltipPosition(clientX, clientY);

    return {
      markerX: snappedX,
      snappedId,
      stationM: snappedId ? stations[snappedId].value : xToStation(snappedX),
      ...tooltipPosition,
    };
  };

  const targetFromPointer = (clientX: number, clientY: number): StationTarget => {
    const visual = visualRef.current;
    if (!visual) return targetAtMarkerX((AXIS_START_X + AXIS_END_X) / 2, clientX, clientY);

    const bounds = visual.getBoundingClientRect();
    const pointerX = ((clientX - bounds.left) / Math.max(1, bounds.width)) * VIEWBOX_WIDTH;
    const pointerY = ((clientY - bounds.top) / Math.max(1, bounds.height)) * VIEWBOX_HEIGHT;
    const clampedX = Math.max(AXIS_START_X, Math.min(AXIS_END_X, pointerX));
    const nearestStation = (Object.keys(stations) as StationId[])
      .map((id) => ({
        id,
        distance: Math.hypot(pointerX - stations[id].x, pointerY - AXIS_Y),
      }))
      .sort((a, b) => a.distance - b.distance)[0];
    const snappedId = nearestStation && nearestStation.distance <= SNAP_RADIUS ? nearestStation.id : null;
    const markerX = snappedId ? stations[snappedId].x : clampedX;

    return {
      markerX,
      snappedId,
      stationM: snappedId ? stations[snappedId].value : xToStation(markerX),
      ...getTooltipPosition(clientX, clientY),
    };
  };

  const toggleTarget = (target: StationTarget) => {
    setSelectedTarget((currentTarget) =>
      currentTarget &&
      currentTarget.snappedId === target.snappedId &&
      Math.abs(currentTarget.markerX - target.markerX) < 1
        ? null
        : target,
    );
  };

  return (
    <div className="min-w-0">
      <div ref={visualRef} className="relative min-w-0">
        <svg
          aria-label="Center of gravity and neutral point on an aft-positive longitudinal station axis"
          className="block aspect-[640/300] h-auto w-full max-w-full min-w-0"
          role="img"
          viewBox="0 0 640 300"
        >
          <text
            x="545"
            y="35"
            className="fill-muted-foreground text-[18px] font-semibold tracking-[0.12em] sm:text-[13px]"
          >
            AFT
          </text>
          <line x1="510" x2="590" y1="54" y2="54" stroke="var(--muted-foreground)" strokeWidth="2.5" />
          <path d="M 590 47 L 604 54 L 590 61 Z" fill="var(--muted-foreground)" />

          <line x1="54" x2="604" y1={AXIS_Y} y2={AXIS_Y} stroke="var(--border)" strokeWidth="4" />
          <line
            x1={Math.min(cgX, neutralPointX)}
            x2={Math.max(cgX, neutralPointX)}
            y1={AXIS_Y}
            y2={AXIS_Y}
            stroke={marginColor}
            strokeLinecap="round"
            strokeWidth="10"
          />

          <line
            x1={cgX}
            x2={cgX}
            y1="102"
            y2={AXIS_Y}
            stroke="var(--chart-1)"
            strokeDasharray="5 6"
            strokeOpacity="0.65"
            strokeWidth="2"
          />
          <circle cx={cgX} cy={AXIS_Y} r="10" fill="var(--chart-1)" stroke="var(--background)" strokeWidth="3" />
          <text x={cgX} y="90" className="fill-foreground text-[20px] font-semibold sm:text-[15px]" textAnchor="middle">
            CG
          </text>

          <line
            x1={neutralPointX}
            x2={neutralPointX}
            y1={AXIS_Y}
            y2="205"
            stroke="var(--chart-2)"
            strokeDasharray="5 6"
            strokeOpacity="0.65"
            strokeWidth="2"
          />
          <path
            d={`M ${neutralPointX} 142 L ${neutralPointX + 12} 154 L ${neutralPointX} 166 L ${neutralPointX - 12} 154 Z`}
            fill="var(--chart-2)"
            stroke="var(--background)"
            strokeWidth="3"
          />
          <text
            x={neutralPointX}
            y="225"
            className="fill-foreground text-[20px] font-semibold sm:text-[15px]"
            textAnchor="middle"
          >
            NP
          </text>

          {activeTarget && (
            <>
              {!activeTarget.snappedId && (
                <line
                  x1={activeTarget.markerX}
                  x2={activeTarget.markerX}
                  y1="116"
                  y2="192"
                  stroke="var(--muted-foreground)"
                  strokeDasharray="4 5"
                  strokeOpacity="0.55"
                  strokeWidth="2"
                />
              )}
              <circle
                cx={activeTarget.markerX}
                cy={AXIS_Y}
                r={activeTarget.snappedId ? 19 : 7}
                fill={activeTarget.snappedId ? "none" : "var(--foreground)"}
                stroke={
                  activeTarget.snappedId === "cg"
                    ? "var(--chart-1)"
                    : activeTarget.snappedId === "np"
                      ? "var(--chart-2)"
                      : "var(--background)"
                }
                strokeOpacity={activeTarget.snappedId ? 0.35 : 1}
                strokeWidth={activeTarget.snappedId ? 3 : 2}
              />
            </>
          )}

          <line
            x1={referenceStartX}
            x2={referenceEndX}
            y1="258"
            y2="258"
            stroke="var(--muted-foreground)"
            strokeDasharray="5 6"
            strokeOpacity="0.7"
            strokeWidth="2"
          />
          <line x1={referenceStartX} x2={referenceStartX} y1="250" y2="266" stroke="var(--muted-foreground)" />
          <line x1={referenceEndX} x2={referenceEndX} y1="250" y2="266" stroke="var(--muted-foreground)" />
          <text
            x={(referenceStartX + referenceEndX) / 2}
            y="285"
            className="fill-muted-foreground text-[18px] font-medium sm:text-[13px]"
            textAnchor="middle"
          >
            1 Lref
          </text>

          <g
            aria-label="Inspect longitudinal stations; the marker snaps to the center of gravity and neutral point"
            aria-pressed={selectedTarget !== null}
            className="cursor-crosshair outline-none"
            role="button"
            tabIndex={0}
            onBlur={() => setHoveredTarget(null)}
            onClick={(event) => toggleTarget(targetFromPointer(event.clientX, event.clientY))}
            onFocus={() => setHoveredTarget(targetAtMarkerX((AXIS_START_X + AXIS_END_X) / 2))}
            onKeyDown={(event) => {
              const currentTarget = hoveredTarget ?? selectedTarget ?? targetAtMarkerX((AXIS_START_X + AXIS_END_X) / 2);
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                const direction = event.key === "ArrowLeft" ? -1 : 1;
                setHoveredTarget(targetAtMarkerX(currentTarget.markerX + direction * 20));
              }
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleTarget(currentTarget);
              }
            }}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setHoveredTarget(targetFromPointer(event.clientX, event.clientY));
            }}
            onPointerLeave={() => setHoveredTarget(null)}
            onPointerMove={(event) => {
              if (event.pointerType === "mouse") setHoveredTarget(targetFromPointer(event.clientX, event.clientY));
            }}
          >
            <rect x="0" y="0" width={VIEWBOX_WIDTH} height={VIEWBOX_HEIGHT} fill="transparent" />
          </g>
        </svg>

        {activeTarget && (
          <div
            className="border-border bg-card text-card-foreground pointer-events-none absolute z-10 w-[190px] max-w-[calc(100%_-_24px)] rounded-lg border px-3 py-2 text-xs shadow-md sm:w-[210px]"
            style={{ left: activeTarget.tooltipLeft, top: activeTarget.tooltipTop }}
          >
            <p className="text-muted-foreground font-semibold tracking-[0.1em] uppercase">
              {activeStation?.shortLabel ?? "Station"}
            </p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums">
              {activeStation?.label ?? `${format(activeTarget.stationM)} m`}
            </p>
            <p className="text-muted-foreground mt-1 tabular-nums">
              {activeStation ? `${format(activeStation.value)} m ` : "Longitudinal position "}from the selected datum
            </p>
          </div>
        )}
      </div>

      <p className="text-muted-foreground mt-2 text-center text-xs">
        Move across the axis; CG and NP snap when nearby.
      </p>
    </div>
  );
}
