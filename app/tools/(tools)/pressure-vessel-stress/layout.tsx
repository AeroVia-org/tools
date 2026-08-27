import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("pressure-vessel-stress");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
