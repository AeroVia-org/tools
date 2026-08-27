import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("thermal-radiation-balance");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
