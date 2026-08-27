import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("free-space-path-loss");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
