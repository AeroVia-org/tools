import type { Metadata } from "next";
import { TOOL_CATALOG } from "@packages/backend/tools";

const toolsByKey = new Map(TOOL_CATALOG.map((tool) => [tool.key, tool]));

export function getToolPageMetadata(toolKey: string): Metadata {
  const tool = toolsByKey.get(toolKey);

  if (!tool) {
    return {
      title: "AeroVia - Tools",
      description: "Open-source aerospace calculators and tools.",
    };
  }

  const title = `AeroVia - ${tool.title}`;
  const description = `${tool.description} Free aerospace calculator and tool by AeroVia.`;
  const url = `https://www.aerovia.org/tools/${tool.key}`;

  return {
    title,
    description,
    keywords: [
      tool.title,
      `${tool.title} calculator`,
      `${tool.title} tool`,
      "aerospace calculator",
      "aerospace tool",
      "aerospace tools",
      tool.category,
      "AeroVia",
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "AeroVia",
      images: [
        {
          url: "https://www.aerovia.org/banners/tools.png",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        {
          url: "https://www.aerovia.org/banners/tools.png",
          alt: title,
        },
      ],
    },
  };
}
