"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import ToolCard from "./components/tool-card";
import { Input } from "@packages/ui/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@packages/ui/components/ui/select";
import { SectionDivider } from "@packages/ui/components/section-divider";
import { CATEGORY_OPTIONS, ToolCategoryOption } from "@packages/backend/tools";
import { allTools } from "./tools";

export default function ToolsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ToolCategoryOption>("All");

  const normalizedSearchQuery = searchQuery.toLowerCase();
  const filteredTools = allTools.filter(
    (tool) =>
      tool.isVisible &&
      (tool.title.toLowerCase().includes(normalizedSearchQuery) ||
        tool.description.toLowerCase().includes(normalizedSearchQuery)) &&
      (selectedCategory === "All" || tool.category === selectedCategory),
  );
  const groupedTools = filteredTools.reduce<Record<string, typeof allTools>>(
    (acc, cur) => {
      (acc[cur.category] ??= []).push(cur);
      return acc;
    },
    {} as Record<string, typeof allTools>,
  );

  return (
    <div className="mx-auto my-8 flex w-full max-w-7xl flex-col gap-8 px-4 lg:px-8">
      <PageHeader
        title="Aerospace Tools"
        description="Explore our open-source aerospace tools, calculators, and simulators"
      />

      {/* Search and Filter Section */}
      <div className="mx-auto w-full max-w-xl">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <Input
            type="text"
            placeholder="Search tools..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:flex-1"
          />
          <Select
            items={CATEGORY_OPTIONS}
            value={selectedCategory}
            onValueChange={(value) => setSelectedCategory(value as ToolCategoryOption)}
          >
            <SelectTrigger className="w-full sm:w-auto sm:min-w-44">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {CATEGORY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tools Grid */}
      {Object.keys(groupedTools).length > 0 ? (
        <div className="flex flex-col gap-4">
          {Object.keys(groupedTools)
            .sort()
            .map((category) => (
              <section key={category} className="flex flex-col gap-4">
                <SectionDivider>{category}</SectionDivider>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {groupedTools[category].map((tool) => (
                    <ToolCard key={tool.key} toolKey={tool.key} />
                  ))}
                </div>
              </section>
            ))}
        </div>
      ) : (
        <div className="py-12 text-center">
          <p className="text-muted-foreground text-lg">No tools found matching your search.</p>
        </div>
      )}
    </div>
  );
}
