import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("survey-grid-mapping-planner");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
