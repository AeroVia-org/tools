"use client";

import { useToolUnitPreference } from "./use-tool-unit-preference";

/** Mount calculators after preferences resolve, so defaults and user edits never race settings. */
export function ToolUnitsReady({ children }: { children: React.ReactNode }) {
  const { isResolved } = useToolUnitPreference();
  if (!isResolved)
    return (
      <div role="status" className="text-muted-foreground p-6">
        Loading tool…
      </div>
    );
  return children;
}
