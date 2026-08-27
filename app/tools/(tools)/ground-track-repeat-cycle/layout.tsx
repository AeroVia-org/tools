import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("ground-track-repeat-cycle");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
