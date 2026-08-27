import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("actuator-disk-hover");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
