import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("field-of-view");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
