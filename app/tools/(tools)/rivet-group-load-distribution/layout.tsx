import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("rivet-group-load-distribution");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
