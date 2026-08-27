import type { ToolManifest } from "../types";

// ---------------------------------------------------------------------------
// Tool Definition
// ---------------------------------------------------------------------------

export const scientificCalculatorTools: ToolManifest = {
  toolKey: "scientific-calculator",
  tags: ["calculator", "desmos", "interactive"],
  nonCallableReason: "UI-embedded Desmos calculator without deterministic shared kernel operations.",
  operations: [],
};
