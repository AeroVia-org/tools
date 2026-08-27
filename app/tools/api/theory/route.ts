// Created an API route because "fs" is not available in client components.
import { readFile } from "fs/promises";
import { join } from "path";
import { NextRequest, NextResponse } from "next/server";

const TOOLS_DIR_CANDIDATES = [
  join(process.cwd(), "app", "tools", "(tools)"),
  join(process.cwd(), "src", "app", "(main)", "(resources)", "(sections)", "tools", "(tools)"),
  join(process.cwd(), "apps", "aerovia", "src", "app", "(main)", "(resources)", "(sections)", "tools", "(tools)"),
];
const TOOL_KEY_PATTERN = /^[a-z0-9-]+$/;

async function loadTheory(toolKey: string): Promise<string> {
  for (const toolsDir of TOOLS_DIR_CANDIDATES) {
    const theoryPath = join(toolsDir, toolKey, "theory.md");

    try {
      return await readFile(theoryPath, "utf-8");
    } catch {
      // Try next candidate directory.
    }
  }

  // Missing file is valid; some tools intentionally do not have theory content yet.
  return "";
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const toolKey = searchParams.get("toolKey");

  if (!toolKey) {
    return NextResponse.json({ error: "toolKey parameter is required" }, { status: 400 });
  }

  if (!TOOL_KEY_PATTERN.test(toolKey)) {
    return NextResponse.json({ error: "Invalid toolKey format" }, { status: 400 });
  }

  const content = await loadTheory(toolKey);
  return NextResponse.json({ content });
}
