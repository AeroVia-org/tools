"use client";

import { useRef, useState } from "react";

import type { BraytonCycleResult } from "@packages/backend/tools/logic/brayton-cycle-analyzer";
import { getToolArrowBase, ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

type CyclePoint = {
  id: "1" | "2" | "3" | "4";
  label: string;
  temperatureK: number;
  x: number;
};

type ActiveState = {
  id: CyclePoint["id"];
  left: number;
  top: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const format = (value: number, digits = 0) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

export default function BraytonCycleVisualization({ result }: { result: BraytonCycleResult }) {
  const chartRef = useRef<HTMLDivElement>(null);
  const [hoveredState, setHoveredState] = useState<ActiveState | null>(null);
  const [selectedState, setSelectedState] = useState<ActiveState | null>(null);
  const points: CyclePoint[] = [
    { id: "1", label: "Inlet", temperatureK: result.inletTemperatureK, x: 190 },
    { id: "2", label: "Compressor exit", temperatureK: result.compressorExitTemperatureK, x: 190 },
    { id: "3", label: "Turbine inlet", temperatureK: result.turbineInletTemperatureK, x: 470 },
    { id: "4", label: "Turbine exit", temperatureK: result.turbineExitTemperatureK, x: 470 },
  ];
  const minTemperature = Math.min(...points.map((point) => point.temperatureK));
  const maxTemperature = Math.max(...points.map((point) => point.temperatureK));
  const temperatureSpan = Math.max(maxTemperature - minTemperature, 1);
  const toY = (temperatureK: number) => 220 - ((temperatureK - minTemperature) / temperatureSpan) * 156;
  const plottedPoints = points.map((point) => ({ ...point, y: toY(point.temperatureK) }));
  const [point1, point2, point3, point4] = plottedPoints;
  const point23Base = getToolArrowBase({
    fromX: 390,
    fromY: point3.y + 24,
    toX: point3.x,
    toY: point3.y,
  });
  const point41Base = getToolArrowBase({
    fromX: 274,
    fromY: point1.y - 24,
    toX: point1.x,
    toY: point1.y,
  });
  const activeState = hoveredState ?? selectedState;
  const activePoint = activeState ? plottedPoints.find((point) => point.id === activeState.id) : null;

  const pointerPosition = (clientX?: number, clientY?: number) => {
    const chart = chartRef.current;
    if (!chart) return { left: 12, top: 12 };
    const bounds = chart.getBoundingClientRect();
    const tooltipWidth = Math.min(190, Math.max(0, bounds.width - 24));
    const tooltipHeight = 70;
    const pointerX = clientX && clientX > 0 ? clientX - bounds.left : bounds.width / 2;
    const pointerY = clientY && clientY > 0 ? clientY - bounds.top : bounds.height / 2;

    return {
      left: clamp(pointerX + 14, 12, bounds.width - tooltipWidth - 12),
      top: clamp(pointerY + 14, 12, bounds.height - tooltipHeight - 12),
    };
  };

  const stateAt = (id: CyclePoint["id"], clientX?: number, clientY?: number): ActiveState => ({
    id,
    ...pointerPosition(clientX, clientY),
  });

  return (
    <div className="grid min-w-0 gap-6">
      <svg
        aria-label="Four gas-turbine stages from inlet through compression, combustion, and expansion"
        className="block aspect-[640/150] h-auto w-full max-w-full min-w-0"
        role="img"
        viewBox="0 0 640 150"
      >
        <defs>
          <ToolArrowMarker id="brayton-stage-arrow" className="fill-primary" />
        </defs>
        <ToolArrowLine
          fromX={76}
          fromY={66}
          toX={562}
          toY={66}
          markerId="brayton-stage-arrow"
          className="stroke-primary fill-none"
          strokeWidth="3"
        />
        {[
          { id: "1", x: 90, label: "Inlet" },
          { id: "2", x: 246, label: "Compressed" },
          { id: "3", x: 402, label: "Heated" },
          { id: "4", x: 548, label: "Expanded" },
        ].map((stage) => (
          <g key={stage.id}>
            <circle cx={stage.x} cy="66" r="17" className="fill-background stroke-foreground" strokeWidth="2.5" />
            <text x={stage.x} y="71" className="fill-foreground text-[15px] font-semibold" textAnchor="middle">
              {stage.id}
            </text>
            <text
              x={stage.x}
              y="24"
              className="fill-muted-foreground text-[12px]"
              dominantBaseline="middle"
              textAnchor="middle"
            >
              {stage.label}
            </text>
          </g>
        ))}
        <path d="M 156 48 L 188 66 L 156 84 Z" className="fill-primary/15 stroke-primary" strokeWidth="2" />
        <path
          d="M 306 80 C 318 54 338 54 350 80 C 336 74 322 74 306 80 Z"
          className="fill-secondary/25 stroke-secondary"
          strokeWidth="2"
        />
        <path d="M 462 48 L 494 66 L 462 84 Z" className="fill-primary/15 stroke-primary" strokeWidth="2" />
        <text
          x="172"
          y="108"
          className="fill-muted-foreground text-[11px]"
          dominantBaseline="middle"
          textAnchor="middle"
        >
          Compressor
        </text>
        <text
          x="328"
          y="108"
          className="fill-muted-foreground text-[11px]"
          dominantBaseline="middle"
          textAnchor="middle"
        >
          Combustor
        </text>
        <text
          x="478"
          y="108"
          className="fill-muted-foreground text-[11px]"
          dominantBaseline="middle"
          textAnchor="middle"
        >
          Turbine
        </text>
      </svg>

      <div ref={chartRef} className="relative min-w-0">
        <svg
          aria-label="Interactive ideal Brayton cycle on a temperature entropy diagram"
          className="block aspect-[640/280] h-auto w-full max-w-full min-w-0"
          role="img"
          viewBox="0 0 640 280"
        >
          <defs>
            <ToolArrowMarker id="brayton-cycle-arrow" className="fill-primary" />
          </defs>

          <path d="M 106 36 V 238 H 552" className="stroke-border fill-none" strokeWidth="2" />
          <text x="82" y="44" className="fill-muted-foreground text-[18px] font-semibold">
            T
          </text>
          <text x="548" y="260" className="fill-muted-foreground text-[18px] font-semibold">
            s
          </text>

          <ToolArrowLine
            fromX={point1.x}
            fromY={point1.y}
            toX={point2.x}
            toY={point2.y}
            markerId="brayton-cycle-arrow"
            className="stroke-primary fill-none"
            strokeWidth="4"
          />
          <path
            d={`M ${point2.x} ${point2.y} C 276 ${point2.y - 24} 390 ${point3.y + 24} ${point23Base.x} ${point23Base.y}`}
            className="stroke-primary fill-none"
            markerEnd="url(#brayton-cycle-arrow)"
            strokeLinecap="butt"
            strokeWidth="4"
          />
          <ToolArrowLine
            fromX={point3.x}
            fromY={point3.y}
            toX={point4.x}
            toY={point4.y}
            markerId="brayton-cycle-arrow"
            className="stroke-primary fill-none"
            strokeWidth="4"
          />
          <path
            d={`M ${point4.x} ${point4.y} C 388 ${point4.y + 24} 274 ${point1.y - 24} ${point41Base.x} ${point41Base.y}`}
            className="stroke-muted-foreground fill-none"
            markerEnd="url(#brayton-cycle-arrow)"
            strokeLinecap="butt"
            strokeWidth="3"
          />

          {plottedPoints.map((point) => {
            const isActive = activeState?.id === point.id;
            return (
              <g
                key={point.id}
                aria-label={`State ${point.id}, ${point.label}, ${format(point.temperatureK)} kelvin`}
                aria-pressed={selectedState?.id === point.id}
                className="cursor-crosshair outline-none"
                role="button"
                tabIndex={0}
                onBlur={() => setHoveredState(null)}
                onClick={(event) => {
                  const next = stateAt(point.id, event.clientX, event.clientY);
                  setSelectedState((current) => (current?.id === point.id ? null : next));
                }}
                onFocus={() => setHoveredState(stateAt(point.id))}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    const next = stateAt(point.id);
                    setSelectedState((current) => (current?.id === point.id ? null : next));
                  }
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHoveredState(stateAt(point.id, event.clientX, event.clientY));
                }}
                onPointerLeave={() => setHoveredState(null)}
                onPointerMove={(event) => {
                  if (event.pointerType === "mouse") setHoveredState(stateAt(point.id, event.clientX, event.clientY));
                }}
              >
                <circle cx={point.x} cy={point.y} r="30" fill="transparent" style={{ touchAction: "manipulation" }} />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isActive ? 13 : 11}
                  className="fill-background stroke-foreground"
                  strokeWidth="2.5"
                />
                <text
                  x={point.x}
                  y={point.y + 4.5}
                  className="fill-foreground pointer-events-none text-[15px] font-semibold"
                  textAnchor="middle"
                >
                  {point.id}
                </text>
              </g>
            );
          })}
        </svg>

        {activeState && activePoint && (
          <div
            className="border-border bg-card text-card-foreground pointer-events-none absolute z-10 w-[190px] max-w-[calc(100%_-_24px)] rounded-lg border px-3 py-2 text-xs shadow-md"
            style={{ left: activeState.left, top: activeState.top }}
          >
            <p className="text-muted-foreground font-semibold tracking-[0.1em] uppercase">State {activePoint.id}</p>
            <p className="mt-0.5 text-sm font-semibold">{activePoint.label}</p>
            <p className="text-muted-foreground mt-1 tabular-nums">{format(activePoint.temperatureK)} K</p>
          </div>
        )}
      </div>
      <p className="text-muted-foreground text-center text-xs">Hover or tap a numbered state to inspect it.</p>
    </div>
  );
}
