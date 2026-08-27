import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("reentry-heating-corridor");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
