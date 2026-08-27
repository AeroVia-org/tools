import { z, ZodError } from "zod";
import { TOOL_CATALOG, TOOL_DEFINITIONS } from "./catalog";
import type { ToolDiscoveryCandidate, ToolManifest, ToolOperationManifest } from "./types";
import { ToolOperationsError } from "./types";

const MAX_DISCOVERY_LIMIT = 10;
const DEFAULT_DISCOVERY_LIMIT = 5;

const catalogByKey = new Map(TOOL_CATALOG.map((tool) => [tool.key, tool] as const));
const manifestByKey = new Map(TOOL_DEFINITIONS.map((manifest) => [manifest.toolKey, manifest] as const));
const isCallable = (manifest: ToolManifest) => manifest.operations.length > 0;
const isPublicTool = (toolKey: string) => catalogByKey.get(toolKey)?.isVisible === true;

const tokenize = (value: string): string[] =>
  value
    .toLowerCase()
    .split(/[^a-z0-9]+/g)
    .map((token) => token.trim())
    .filter(Boolean);

const scoreCandidate = (query: string, manifest: ToolManifest): number => {
  const tool = catalogByKey.get(manifest.toolKey);
  if (!tool || !tool.isVisible || !isCallable(manifest)) return 0;

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return 0;

  const searchable = [
    tool.key,
    tool.title,
    tool.description,
    tool.category,
    ...manifest.tags,
    ...manifest.operations.map((operation) => operation.operation),
    ...manifest.operations.map((operation) => operation.description),
  ].join(" ");

  const searchableTokens = new Set(tokenize(searchable));
  let score = 0;

  for (const token of queryTokens) {
    if (searchableTokens.has(token)) {
      score += 3;
    }

    if (tool.key.includes(token)) {
      score += 2;
    }

    if (tool.title.toLowerCase().includes(token)) {
      score += 2;
    }
  }

  return score;
};

const getOperationManifest = (toolKey: string, operation: string): ToolOperationManifest => {
  const manifest = manifestByKey.get(toolKey);
  if (!manifest) {
    throw new ToolOperationsError("UNKNOWN_TOOL_OR_OPERATION", `Unknown tool key: ${toolKey}`);
  }

  if (!isCallable(manifest)) {
    const reason = manifest.nonCallableReason ?? "Tool is marked as non-callable.";
    throw new ToolOperationsError("TOOL_NOT_CALLABLE", `${toolKey} is not callable. ${reason}`);
  }

  const operationManifest = manifest.operations.find((item) => item.operation === operation);
  if (!operationManifest) {
    throw new ToolOperationsError(
      "UNKNOWN_TOOL_OR_OPERATION",
      `Unknown operation '${operation}' for tool '${toolKey}'.`,
    );
  }

  return operationManifest;
};

const stripReservedDollarKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => stripReservedDollarKeys(item));
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !key.startsWith("$"))
      .map(([key, nestedValue]) => [key, stripReservedDollarKeys(nestedValue)]),
  );
};

const findNonSerializableResultPath = (value: unknown, path: string[] = []): string | null => {
  if (value === undefined || typeof value === "function" || typeof value === "symbol" || typeof value === "bigint") {
    return path.join(".") || "<result>";
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? null : path.join(".") || "<result>";
  }

  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index++) {
      const nestedPath = findNonSerializableResultPath(value[index], [...path, String(index)]);
      if (nestedPath) return nestedPath;
    }
  }

  if (value && typeof value === "object") {
    for (const [key, nestedValue] of Object.entries(value)) {
      const nestedPath = findNonSerializableResultPath(nestedValue, [...path, key]);
      if (nestedPath) return nestedPath;
    }
  }

  return null;
};

const validateRegistry = () => {
  for (const tool of TOOL_CATALOG) {
    if (tool.key.trim().length === 0 || tool.title.trim().length === 0 || tool.description.trim().length === 0) {
      throw new ToolOperationsError(
        "INVALID_TOOL_METADATA",
        `Tool '${tool.key || "<missing-key>"}' must have non-empty key, title, and description.`,
      );
    }
  }

  for (const manifest of TOOL_DEFINITIONS) {
    if (!catalogByKey.has(manifest.toolKey)) {
      throw new ToolOperationsError("INVALID_MANIFEST", `Manifest references unknown tool key '${manifest.toolKey}'.`);
    }

    if (!isCallable(manifest)) {
      continue;
    }

    for (const operation of manifest.operations) {
      if (operation.operation.trim().length === 0 || operation.description.trim().length === 0) {
        throw new ToolOperationsError(
          "INVALID_MANIFEST",
          `Tool '${manifest.toolKey}' has an operation with missing name or description.`,
        );
      }
    }
  }

  for (const tool of TOOL_CATALOG.filter((item) => item.isVisible)) {
    const manifest = manifestByKey.get(tool.key);
    if (!manifest) {
      throw new ToolOperationsError("MISSING_VISIBLE_MANIFEST", `Missing manifest for visible tool '${tool.key}'.`);
    }

    if (!isCallable(manifest) && (!manifest.nonCallableReason || manifest.nonCallableReason.trim().length === 0)) {
      throw new ToolOperationsError(
        "INVALID_MANIFEST",
        `Visible non-callable tool '${tool.key}' must include nonCallableReason.`,
      );
    }
  }
};

validateRegistry();

export function discoverToolCandidates(
  query: string,
  limit: number = DEFAULT_DISCOVERY_LIMIT,
): ToolDiscoveryCandidate[] {
  const safeLimit = Math.max(1, Math.min(MAX_DISCOVERY_LIMIT, Math.floor(limit)));
  const trimmedQuery = query.trim();

  if (trimmedQuery.length === 0) {
    return [];
  }

  const scored = TOOL_DEFINITIONS.flatMap((manifest) => {
    const tool = catalogByKey.get(manifest.toolKey);
    if (!tool || !tool.isVisible) {
      return [];
    }

    return [
      {
        manifest,
        tool,
        score: scoreCandidate(trimmedQuery, manifest),
      },
    ];
  });

  return scored
    .filter((item) => item.score > 0 && item.tool.isVisible && isCallable(item.manifest))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.tool.title.localeCompare(b.tool.title);
    })
    .slice(0, safeLimit)
    .map(({ manifest, tool }) => ({
      toolKey: tool.key,
      title: tool.title,
      description: tool.description,
      category: tool.category,
      tags: manifest.tags,
      operations: manifest.operations.map((operation) => ({
        operation: operation.operation,
        description: operation.description,
      })),
    }));
}

export function getToolOperationSchema(toolKey: string, operation: string) {
  if (!isPublicTool(toolKey)) {
    throw new ToolOperationsError("UNKNOWN_TOOL_OR_OPERATION", `Unknown tool key: ${toolKey}`);
  }

  const operationManifest = getOperationManifest(toolKey, operation);
  const rawSchema = z.toJSONSchema(operationManifest.inputSchema);
  return stripReservedDollarKeys(rawSchema);
}

export async function executeToolOperation(toolKey: string, operation: string, args: Record<string, unknown>) {
  if (!isPublicTool(toolKey)) {
    throw new ToolOperationsError("UNKNOWN_TOOL_OR_OPERATION", `Unknown tool key: ${toolKey}`);
  }

  const operationManifest = getOperationManifest(toolKey, operation);

  try {
    const parsedInput = operationManifest.inputSchema.parse(args);
    const result = await operationManifest.execute(parsedInput);
    const nonSerializablePath = findNonSerializableResultPath(result);

    if (nonSerializablePath) {
      throw new ToolOperationsError(
        "EXECUTION_ERROR",
        `Tool result contains a non-JSON-serializable value at ${nonSerializablePath}.`,
      );
    }

    return result;
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ToolOperationsError("VALIDATION_ERROR", error.message);
    }

    if (error instanceof ToolOperationsError) {
      throw error;
    }

    throw new ToolOperationsError(
      "EXECUTION_ERROR",
      error instanceof Error ? error.message : "Unknown tool execution error.",
    );
  }
}
