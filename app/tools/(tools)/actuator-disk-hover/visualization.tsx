"use client";

import { useId, useRef, useState } from "react";

import type { ActuatorDiskHoverResult } from "@packages/backend/tools/logic/actuator-disk-hover";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

type StationId = "upstream" | "disk" | "wake";

interface ActiveStationTarget {
  id: StationId;
  tooltipLeft: number;
}

interface FlowStation {
  id: StationId;
  markerY: number;
  guideStart: number;
  guideEnd: number;
  hitY: number;
  hitHeight: number;
  eyebrow: string;
  value: string;
  detail: string;
}

export default function ActuatorDiskHoverVisualization({ result }: { result: ActuatorDiskHoverResult }) {
  const id = useId().replaceAll(":", "");
  const visualRef = useRef<HTMLDivElement>(null);
  const [hoveredStation, setHoveredStation] = useState<ActiveStationTarget | null>(null);
  const [selectedStation, setSelectedStation] = useState<ActiveStationTarget | null>(null);
  const wakeVelocityMps = result.inducedVelocityMps * 2;
  const flowArrowId = `${id}-flow-arrow`;
  const streamtubeGradientId = `${id}-streamtube-gradient`;
  const activeTarget = hoveredStation ?? selectedStation;
  const stations: FlowStation[] = [
    {
      id: "upstream",
      markerY: 86,
      guideStart: 170,
      guideEnd: 530,
      hitY: 32,
      hitHeight: 112,
      eyebrow: "Upstream",
      value: "Approximately 0 m/s",
      detail: "Still air enters the streamtube.",
    },
    {
      id: "disk",
      markerY: 202,
      guideStart: 205,
      guideEnd: 495,
      hitY: 144,
      hitHeight: 112,
      eyebrow: "At the disk",
      value: `${format(result.inducedVelocityMps)} m/s`,
      detail: "The disk adds momentum; ideal power is T × vi.",
    },
    {
      id: "wake",
      markerY: 330,
      guideStart: 252,
      guideEnd: 448,
      hitY: 256,
      hitHeight: 132,
      eyebrow: "Far wake",
      value: `${format(wakeVelocityMps)} m/s`,
      detail: "Velocity reaches 2vi while area contracts to A/2.",
    },
  ];
  const activeStation = stations.find((station) => station.id === activeTarget?.id) ?? null;

  const getTooltipLeft = (clientX?: number) => {
    const visual = visualRef.current;
    if (!visual) return 12;

    const bounds = visual.getBoundingClientRect();
    const tooltipWidth = Math.min(210, Math.max(0, bounds.width - 24));
    const availableTravel = Math.max(0, bounds.width - tooltipWidth - 24);
    const pointerX = clientX && clientX > 0 ? clientX - bounds.left : bounds.width / 2;
    const position = Math.max(0, Math.min(1, pointerX / Math.max(1, bounds.width)));
    return 12 + position * availableTravel;
  };

  const targetStation = (stationId: StationId, clientX?: number): ActiveStationTarget => ({
    id: stationId,
    tooltipLeft: getTooltipLeft(clientX),
  });

  const toggleStation = (stationId: StationId, clientX?: number) => {
    setSelectedStation((currentStation) =>
      currentStation?.id === stationId ? null : targetStation(stationId, clientX),
    );
  };

  return (
    <div className="min-w-0">
      <div ref={visualRef} className="relative min-w-0">
        <svg
          aria-label="A wide streamtube contracting through an actuator disk into a faster hover wake"
          className="block aspect-[700/420] h-auto w-full max-w-full min-w-0"
          role="img"
          viewBox="0 0 700 420"
        >
          <defs>
            <ToolArrowMarker id={flowArrowId} size="compact" fill="var(--chart-1)" />
            <linearGradient id={streamtubeGradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.04" />
              <stop offset="48%" stopColor="var(--chart-1)" stopOpacity="0.1" />
              <stop offset="52%" stopColor="var(--chart-1)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          <path
            d="M 150 36 C 162 98 190 150 205 202 C 225 272 240 332 248 388 L 452 388 C 460 332 475 272 495 202 C 510 150 538 98 550 36 Z"
            fill={`url(#${streamtubeGradientId})`}
          />
          <path
            d="M 150 36 C 162 98 190 150 205 202 C 225 272 240 332 248 388"
            fill="none"
            opacity="0.5"
            stroke="var(--chart-1)"
            strokeLinecap="round"
            strokeWidth="2.5"
          />
          <path
            d="M 550 36 C 538 98 510 150 495 202 C 475 272 460 332 452 388"
            fill="none"
            opacity="0.5"
            stroke="var(--chart-1)"
            strokeLinecap="round"
            strokeWidth="2.5"
          />

          <ToolArrowLine
            fromX={350}
            fromY={64}
            toX={350}
            toY={350}
            markerId={flowArrowId}
            size="compact"
            fill="none"
            opacity="0.85"
            stroke="var(--chart-1)"
            strokeWidth="3"
          />

          <text
            x="350"
            y="24"
            className="fill-muted-foreground text-[17px] font-medium tracking-[0.14em] sm:text-[12px]"
            textAnchor="middle"
          >
            STILL AIR
          </text>
          <text
            x="350"
            y="414"
            className="fill-muted-foreground text-[17px] font-medium tracking-[0.14em] sm:text-[12px]"
            textAnchor="middle"
          >
            FAR WAKE
          </text>

          <rect x="205" y="196" width="290" height="12" rx="6" fill="var(--foreground)" />
          <text
            x="350"
            y="184"
            className="fill-foreground text-[18px] font-semibold tracking-[0.08em] sm:text-[13px]"
            textAnchor="middle"
          >
            ACTUATOR DISK
          </text>

          {activeStation && (
            <line
              x1={activeStation.guideStart}
              x2={activeStation.guideEnd}
              y1={activeStation.markerY}
              y2={activeStation.markerY}
              opacity="0.9"
              stroke="var(--chart-2)"
              strokeLinecap="round"
              strokeWidth="4"
            />
          )}

          {stations.map((station) => (
            <g
              key={station.id}
              aria-label={`${station.eyebrow}: ${station.value}. ${station.detail}`}
              aria-pressed={selectedStation?.id === station.id}
              className="cursor-pointer outline-none"
              role="button"
              tabIndex={0}
              onBlur={() => setHoveredStation(null)}
              onClick={(event) => toggleStation(station.id, event.clientX)}
              onFocus={() => setHoveredStation(targetStation(station.id))}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  toggleStation(station.id);
                }
              }}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") {
                  setHoveredStation(targetStation(station.id, event.clientX));
                }
              }}
              onPointerLeave={() => setHoveredStation(null)}
              onPointerMove={(event) => {
                if (event.pointerType === "mouse") {
                  setHoveredStation(targetStation(station.id, event.clientX));
                }
              }}
            >
              <rect x="0" y={station.hitY} width="700" height={station.hitHeight} fill="transparent" />
            </g>
          ))}
        </svg>

        {activeStation && (
          <div
            className="border-border bg-card text-card-foreground pointer-events-none absolute z-10 w-[210px] max-w-[calc(100%_-_24px)] rounded-lg border px-3 py-2 text-xs shadow-md"
            style={{
              left: activeTarget?.tooltipLeft,
              top: `clamp(12px, calc(${((activeStation.markerY / 420) * 100).toFixed(2)}% - 32px), calc(100% - 92px))`,
            }}
          >
            <p className="text-muted-foreground font-semibold tracking-[0.1em] uppercase">{activeStation.eyebrow}</p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums">{activeStation.value}</p>
            <p className="text-muted-foreground mt-1">{activeStation.detail}</p>
          </div>
        )}
      </div>

      <p className="text-muted-foreground mt-2 text-center text-xs">Hover or tap the streamtube for airflow details.</p>
    </div>
  );
}
