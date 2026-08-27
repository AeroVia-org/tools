"use client";

import type { DeltaVBudgetResult, MissionPhase } from "@packages/backend/tools/logic/delta-v-budget";

interface DeltaVBudgetVisualizationProps {
  result: DeltaVBudgetResult;
}

const categoryLabels: Record<MissionPhase["category"], string> = {
  launch: "Launch",
  transfer: "Transfer",
  orbital: "Orbital",
  landing: "Landing",
  other: "Other",
};

const categoryStyles: Record<MissionPhase["category"], { bar: string; dot: string }> = {
  launch: { bar: "bg-red-500", dot: "bg-red-500" },
  transfer: { bar: "bg-blue-500", dot: "bg-blue-500" },
  orbital: { bar: "bg-green-500", dot: "bg-green-500" },
  landing: { bar: "bg-orange-500", dot: "bg-orange-500" },
  other: { bar: "bg-purple-500", dot: "bg-purple-500" },
};

function phaseShare(phase: MissionPhase, total: number) {
  if (total <= 0) return 0;
  return Math.max(4, (phase.deltaV / total) * 100);
}

export function DeltaVBudgetVisualization({ result }: DeltaVBudgetVisualizationProps) {
  const enabledPhases = result.enabledPhases;
  const total = result.enabledTotalDeltaV;

  return (
    <div className="border-border/70 space-y-5 border-t pt-5">
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-foreground text-base font-semibold">Active phase sequence</h3>
          <span className="text-muted-foreground">{result.enabledTotalDeltaVKm.toFixed(2)} km/s</span>
        </div>

        {enabledPhases.length > 0 ? (
          <>
            <div className="bg-muted flex h-7 overflow-hidden rounded-md">
              {enabledPhases.map((phase) => (
                <div
                  key={phase.id}
                  className={`${categoryStyles[phase.category].bar} min-w-2`}
                  style={{ width: `${phaseShare(phase, total)}%` }}
                  title={`${phase.name}: ${phase.deltaV.toLocaleString()} m/s`}
                />
              ))}
            </div>

            <div className="space-y-3">
              {enabledPhases.map((phase, index) => (
                <div key={phase.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-sm">
                  <span
                    className={`${categoryStyles[phase.category].dot} flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium text-white`}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-foreground truncate font-medium">{phase.name}</div>
                    <div className="text-muted-foreground text-xs">{categoryLabels[phase.category]}</div>
                  </div>
                  <span className="text-foreground font-medium">{(phase.deltaV / 1000).toFixed(2)} km/s</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="border-border bg-muted/20 rounded-lg border border-dashed p-6 text-center">
            <p className="text-muted-foreground text-sm">Enable at least one phase to visualize the active budget.</p>
          </div>
        )}
      </section>
    </div>
  );
}
