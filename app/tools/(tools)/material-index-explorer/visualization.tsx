"use client";

import { useToolUnits } from "../../components/use-tool-units";

import { useState } from "react";

import type { MaterialIndexResult, MaterialIndexRow } from "@packages/backend/tools/logic/material-index-explorer";
import { ToolArrowLine, ToolArrowMarker } from "../../components/tool-arrow";

const format = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const logPosition = (value: number, min: number, max: number, start: number, length: number) => {
  const fraction = (Math.log10(value) - Math.log10(min)) / (Math.log10(max) - Math.log10(min));
  return start + clamp(fraction, 0, 1) * length;
};

const rankColor = (index: number) => {
  if (index === 0) return "var(--chart-2)";
  if (index === 1) return "var(--chart-1)";
  if (index === 2) return "var(--chart-3)";
  return "var(--muted-foreground)";
};

function propertyValue(material: MaterialIndexRow, objective: MaterialIndexResult["objective"]) {
  return objective.includes("strength") ? material.yieldStrengthMpa : material.elasticModulusGpa;
}

function indexPropertyAtDensity(
  densityKgM3: number,
  reference: MaterialIndexRow,
  objective: MaterialIndexResult["objective"],
  multiplier: number,
) {
  const rho = densityKgM3;
  const index = reference.performanceIndex * multiplier;

  switch (objective) {
    case "tension-stiffness":
      return (index * rho) / 1e9;
    case "beam-stiffness":
      return (index * rho) ** 2 / 1e9;
    case "plate-stiffness":
      return (index * rho) ** 3 / 1e9;
    case "tension-strength":
      return (index * rho) / 1e6;
    case "beam-strength":
      return (index * rho) ** 1.5 / 1e6;
  }
}

function indexLinePath({
  reference,
  objective,
  multiplier,
  densityMin,
  densityMax,
  propertyMin,
  propertyMax,
  plot,
}: {
  reference: MaterialIndexRow;
  objective: MaterialIndexResult["objective"];
  multiplier: number;
  densityMin: number;
  densityMax: number;
  propertyMin: number;
  propertyMax: number;
  plot: { x: number; y: number; width: number; height: number };
}) {
  const samples = Array.from({ length: 60 }, (_, index) => {
    const density = densityMin * (densityMax / densityMin) ** (index / 59);
    const property = indexPropertyAtDensity(density, reference, objective, multiplier);
    const x = logPosition(density, densityMin, densityMax, plot.x, plot.width);
    const y = plot.y + plot.height - logPosition(property, propertyMin, propertyMax, 0, plot.height);
    return { x, y, property };
  }).filter((point) => point.property >= propertyMin * 0.55 && point.property <= propertyMax * 1.8);

  return samples
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(" ");
}

export default function MaterialIndexVisualization({ result }: { result: MaterialIndexResult }) {
  const displayUnits = useToolUnits();
  const propertyUnit = result.objective.includes("strength") ? "MPa" : "GPa";
  const [activeMaterialName, setActiveMaterialName] = useState<string | null>(null);
  const ranked = result.rankedMaterials;
  const best = ranked[0];
  const customMaterial = ranked.find((material) => material.name.toLowerCase().includes("custom"));
  const comparison = customMaterial ?? ranked[1] ?? best;
  const densityMin = 1200;
  const densityMax = 9000;
  const propertyValues = ranked.map((material) => propertyValue(material, result.objective));
  const propertyMin = Math.max(10, Math.min(...propertyValues) * 0.55);
  const propertyMax = Math.max(...propertyValues) * 1.65;
  const plot = { x: 84, y: 52, width: 526, height: 382 };
  const bestRodWidth = clamp(Math.sqrt(best.stiffnessLimitedAreaMm2) * 2.7, 10, 52);
  const comparisonRodWidth = clamp(Math.sqrt(comparison.stiffnessLimitedAreaMm2) * 2.7, 10, 52);
  const plottedMaterials = ranked.map((material, index) => ({
    material,
    rank: index + 1,
    x: logPosition(material.densityKgM3, densityMin, densityMax, plot.x, plot.width),
    y:
      plot.y +
      plot.height -
      logPosition(propertyValue(material, result.objective), propertyMin, propertyMax, 0, plot.height),
  }));
  const activePoint = plottedMaterials.find((point) => point.material.name === activeMaterialName) ?? null;
  const tooltip = activePoint
    ? {
        width: 218,
        height: 124,
        x: clamp(activePoint.x + 18, plot.x + 8, plot.x + plot.width - 218),
        y: clamp(activePoint.y - 94, plot.y + 8, plot.y + plot.height - 124),
      }
    : null;

  return (
    <div className="grid min-w-0 gap-6">
      <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2 className="text-foreground text-xl font-semibold">Selection map</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Materials above the diagonal guide lines deliver more stiffness or strength per kilogram.
          </p>
        </div>
        <p className="text-muted-foreground text-sm">{result.objectiveLabel}</p>
      </div>

      <svg
        viewBox="0 0 720 570"
        className="aspect-[720/570] w-full min-w-0"
        role="img"
        aria-label="Material selection map with density and stiffness or strength axes"
        onPointerLeave={() => setActiveMaterialName(null)}
      >
        <defs>
          <ToolArrowMarker id="material-axis-arrow" size="compact" className="fill-muted-foreground" />
        </defs>

        <line
          x1={plot.x}
          x2={plot.x}
          y1={plot.y}
          y2={plot.y + plot.height}
          className="stroke-border"
          strokeWidth="1.5"
        />
        <ToolArrowLine
          fromX={plot.x}
          fromY={plot.y + plot.height}
          toX={plot.x + plot.width}
          toY={plot.y + plot.height}
          markerId="material-axis-arrow"
          size="compact"
          className="stroke-border"
          strokeWidth="1.5"
        />

        {[1500, 3000, 6000, 9000].map((density) => {
          const x = logPosition(density, densityMin, densityMax, plot.x, plot.width);
          return (
            <g key={format(displayUnits.value(density, "kg/m3"), 1)}>
              <line
                x1={x}
                x2={x}
                y1={plot.y}
                y2={plot.y + plot.height}
                className="stroke-border/45"
                strokeDasharray="4 6"
              />
              <text
                x={x}
                y={plot.y + plot.height + 28}
                textAnchor="middle"
                className="fill-muted-foreground text-[13px]"
              >
                {format(displayUnits.value(density, "kg/m3"), 1)}
              </text>
            </g>
          );
        })}

        {[propertyMin, Math.sqrt(propertyMin * propertyMax), propertyMax].map((value) => {
          const y = plot.y + plot.height - logPosition(value, propertyMin, propertyMax, 0, plot.height);
          return (
            <g key={value}>
              <line
                x1={plot.x}
                x2={plot.x + plot.width}
                y1={y}
                y2={y}
                className="stroke-border/45"
                strokeDasharray="4 6"
              />
              <text x={plot.x - 12} y={y + 4} textAnchor="end" className="fill-muted-foreground text-[13px]">
                {format(displayUnits.value(value, propertyUnit), 1)}
              </text>
            </g>
          );
        })}

        {[0.35, 0.7, 1].map((multiplier) => (
          <path
            key={multiplier}
            d={indexLinePath({
              reference: best,
              objective: result.objective,
              multiplier,
              densityMin,
              densityMax,
              propertyMin,
              propertyMax,
              plot,
            })}
            className={multiplier === 1 ? "stroke-foreground/70 fill-none" : "stroke-muted-foreground/35 fill-none"}
            strokeDasharray={multiplier === 1 ? "none" : "5 7"}
            strokeWidth={multiplier === 1 ? 2.2 : 1.5}
          />
        ))}

        {plottedMaterials.map(({ material, rank, x, y }) => {
          const isTop = rank <= 3;
          const isActive = material.name === activeMaterialName;

          return (
            <g key={material.name}>
              <circle
                cx={x}
                cy={y}
                r={isActive ? 11 : isTop ? 8 : 5}
                fill="var(--background)"
                stroke={rankColor(rank - 1)}
                strokeWidth={isActive ? 3.6 : isTop ? 3 : 2}
                className="cursor-pointer transition-[r]"
                tabIndex={0}
                role="button"
                aria-label={`${material.name}, rank ${rank}, density ${displayUnits.format(material.densityKgM3, "kg/m3", 2)}`}
                onFocus={() => setActiveMaterialName(material.name)}
                onBlur={() => setActiveMaterialName(null)}
                onPointerEnter={() => setActiveMaterialName(material.name)}
                onPointerLeave={() => setActiveMaterialName(null)}
                onPointerDown={(event) => {
                  setActiveMaterialName(material.name);

                  if (event.pointerType !== "mouse") {
                    window.setTimeout(() => setActiveMaterialName(null), 2200);
                  }
                }}
              />
              {isTop && (
                <text x={x + 12} y={y - 8} className="fill-foreground text-[14px] font-semibold">
                  {material.name}
                </text>
              )}
            </g>
          );
        })}

        {activePoint && tooltip && (
          <>
            <line
              x1={activePoint.x}
              x2={tooltip.x + (tooltip.x > activePoint.x ? 0 : tooltip.width)}
              y1={activePoint.y}
              y2={tooltip.y + tooltip.height / 2}
              className="stroke-foreground/25"
              strokeWidth="1.5"
              pointerEvents="none"
            />
            <g pointerEvents="none">
              <rect
                x={tooltip.x}
                y={tooltip.y}
                width={tooltip.width}
                height={tooltip.height}
                rx="10"
                className="fill-background stroke-border"
                strokeWidth="1.5"
              />
              <text x={tooltip.x + 14} y={tooltip.y + 24} className="fill-foreground text-[14px] font-semibold">
                #{activePoint.rank} {activePoint.material.name}
              </text>
              <text x={tooltip.x + 14} y={tooltip.y + 47} className="fill-muted-foreground text-[12px]">
                density {displayUnits.format(activePoint.material.densityKgM3, "kg/m3", 2)}
              </text>
              <text x={tooltip.x + 14} y={tooltip.y + 66} className="fill-muted-foreground text-[12px]">
                E/rho {format(activePoint.material.specificStiffnessMNmPerKg, 1)} MN m/kg
              </text>
              <text x={tooltip.x + 14} y={tooltip.y + 85} className="fill-muted-foreground text-[12px]">
                index {format(activePoint.material.normalizedPerformance, 3)} relative
              </text>
              <text x={tooltip.x + 14} y={tooltip.y + 104} className="fill-muted-foreground text-[12px]">
                tie mass {displayUnits.format(activePoint.material.governingTieMassKg * 1000, "g", 2)}
              </text>
            </g>
          </>
        )}

        <text x={plot.x + plot.width / 2} y="514" textAnchor="middle" className="fill-muted-foreground text-[14px]">
          density rho ({displayUnits.unit("kg/m3")})
        </text>
        <text
          x="22"
          y={plot.y + plot.height / 2}
          textAnchor="middle"
          transform={`rotate(-90 22 ${plot.y + plot.height / 2})`}
          className="fill-muted-foreground text-[14px]"
        >
          {result.objective.includes("strength") ? "yield strength sigma_y" : "elastic modulus E"} (
          {displayUnits.unit(propertyUnit)})
        </text>
        <text x="466" y="70" className="fill-foreground text-[14px] font-semibold">
          higher material index
        </text>
      </svg>

      <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        <span>Each point is one material candidate.</span>
        <span>Hover, focus, or tap a point to inspect the ranking inputs.</span>
      </div>

      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <svg
          viewBox="0 0 560 190"
          className="bg-background aspect-[560/190] w-full min-w-0 rounded-md"
          role="img"
          aria-label="Tension member sizing comparison"
        >
          <defs>
            <ToolArrowMarker id="tie-load-arrow" fill="var(--chart-1)" />
          </defs>
          <ToolArrowLine
            fromX={58}
            fromY={54}
            toX={502}
            toY={54}
            markerId="tie-load-arrow"
            className="stroke-primary/60"
            strokeWidth="3"
          />
          <ToolArrowLine
            fromX={502}
            fromY={54}
            toX={58}
            toY={54}
            markerId="tie-load-arrow"
            className="stroke-primary/60"
            strokeWidth="3"
          />
          <text x="244" y="36" textAnchor="middle" className="fill-muted-foreground text-[12px]">
            same load and axial stiffness target
          </text>

          <TieRod y={94} width={bestRodWidth} color="var(--chart-2)" material={best} label="Best index" />
          <TieRod y={142} width={comparisonRodWidth} color="var(--chart-1)" material={comparison} label="Comparison" />
        </svg>

        <div className="grid content-center gap-4 text-sm sm:grid-cols-3 lg:grid-cols-1">
          <Readout
            label="Best material"
            value={best.name}
            detail={`${displayUnits.format(best.governingTieMassKg * 1000, "g", 2)} reference tie`}
          />
          <Readout
            label="Comparison mass"
            value={`${format(comparison.relativeMassForObjective, 2)}x`}
            detail={`${comparison.name} by selected index`}
          />
          <Readout
            label="Governing check"
            value={best.governingMode}
            detail={`area ${displayUnits.format(best.stiffnessLimitedAreaMm2, "mm2", 3)} by stiffness`}
          />
        </div>
      </div>
    </div>
  );
}

function TieRod({
  y,
  width,
  color,
  material,
  label,
}: {
  y: number;
  width: number;
  color: string;
  material: MaterialIndexRow;
  label: string;
}) {
  const displayUnits = useToolUnits();
  return (
    <g>
      <text x="44" y={y + 4} className="fill-muted-foreground text-[12px]">
        {label}
      </text>
      <rect x="156" y={y - width / 2} width="276" height={width} rx={width / 2} fill={color} opacity="0.88" />
      <circle cx="156" cy={y} r={Math.max(9, width / 2 + 4)} fill="var(--background)" stroke={color} strokeWidth="3" />
      <circle cx="432" cy={y} r={Math.max(9, width / 2 + 4)} fill="var(--background)" stroke={color} strokeWidth="3" />
      <text x="454" y={y - 4} className="fill-foreground text-[12px] font-semibold">
        {material.name}
      </text>
      <text x="454" y={y + 13} className="fill-muted-foreground text-[11px]">
        {displayUnits.format(material.governingTieMassKg * 1000, "g", 2)}
      </text>
    </g>
  );
}

function Readout({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground">{label}</p>
      <p className="text-foreground mt-1 text-lg font-semibold break-words tabular-nums">{value}</p>
      <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{detail}</p>
    </div>
  );
}
