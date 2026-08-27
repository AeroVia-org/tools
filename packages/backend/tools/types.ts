import { z } from "zod";

export const TOOL_CATEGORIES = [
  "General Utilities",
  "Atmospheric & Flight",
  "Aerodynamics",
  "Propulsion",
  "Orbital Mechanics",
  "Structures",
  "Communications",
  "Mission Planning",
  "Astronomy",
  "Navigation",
  "UAV Operations",
  "Photography / Imaging",
] as const;

export type ToolCategory = (typeof TOOL_CATEGORIES)[number];
export type ToolAuthorId = string;

export interface BaseTool {
  isVisible: boolean;
  key: string;
  title: string;
  description: string;
  category: ToolCategory;
  authors?: ToolAuthorId[];
}

export type ToolCategoryOption = ToolCategory | "All";

export const CATEGORY_OPTIONS: { value: ToolCategoryOption; label: string }[] = [
  { value: "All", label: "All Categories" },
  ...TOOL_CATEGORIES.map((category) => ({ value: category, label: category })),
];

export type ToolOperationManifest = {
  operation: string;
  description: string;
  inputSchema: z.ZodTypeAny;
  execute: (input: any) => Promise<unknown> | unknown;
};

export type ToolManifest = {
  toolKey: string;
  tags: string[];
  nonCallableReason?: string;
  operations: ToolOperationManifest[];
};

export type ToolDiscoveryCandidate = {
  toolKey: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  operations: Array<{
    operation: string;
    description: string;
  }>;
};

export type ToolOperationsErrorCode =
  | "INVALID_TOOL_METADATA"
  | "MISSING_VISIBLE_MANIFEST"
  | "INVALID_MANIFEST"
  | "TOOL_NOT_CALLABLE"
  | "UNKNOWN_TOOL_OR_OPERATION"
  | "VALIDATION_ERROR"
  | "EXECUTION_ERROR";

export class ToolOperationsError extends Error {
  code: ToolOperationsErrorCode;

  constructor(code: ToolOperationsErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}
