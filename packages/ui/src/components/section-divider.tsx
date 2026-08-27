"use client";

import * as React from "react";
import { cn } from "@packages/ui/lib/utils";

export interface SectionDividerProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * The text to display in the divider
   */
  children: React.ReactNode;
}

/**
 * A section divider component with a text label flanked by horizontal lines.
 * Commonly used to separate sections of content with clear visual hierarchy.
 */
function SectionDivider({ children, className, ...props }: SectionDividerProps) {
  return (
    <div
      className={cn(
        "text-muted-foreground flex w-full items-center gap-2 py-1 text-xs font-semibold tracking-wide uppercase",
        className,
      )}
      {...props}
    >
      <span className="border-border grow border-t" />
      <span className="px-1">{children}</span>
      <span className="border-border grow border-t" />
    </div>
  );
}

export { SectionDivider };
