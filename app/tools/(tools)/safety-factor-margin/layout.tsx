import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("safety-factor-margin");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
