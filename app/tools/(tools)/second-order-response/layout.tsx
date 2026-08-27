import type { ReactNode } from "react";
import { getToolPageMetadata } from "../../components/tool-metadata";

export const metadata = getToolPageMetadata("second-order-response");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
