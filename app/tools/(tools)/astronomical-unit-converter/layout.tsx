import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("astronomical-unit-converter");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
