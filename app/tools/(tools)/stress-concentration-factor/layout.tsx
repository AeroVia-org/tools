import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("stress-concentration-factor");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
