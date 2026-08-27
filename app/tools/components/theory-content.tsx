"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { safeRawMarkdownRehypePlugins } from "@packages/ui/components/markdown/safe-raw-markdown-rehype";
import "@packages/ui/components/markdown/katex-styles";

interface TheoryContentProps {
  content: string;
}

export function normalizeTheoryMath(content: string) {
  return content
    .replace(/\\\[/g, "$$")
    .replace(/\\\]/g, "$$")
    .replace(/\\\(/g, "$")
    .replace(/\\\)/g, "$")
    .replace(/\\_/g, "_");
}

export default function TheoryContent({ content }: TheoryContentProps) {
  const normalizedContent = normalizeTheoryMath(content);

  return (
    <div className="border-border bg-card min-w-0 rounded-lg border p-4 shadow-lg sm:p-6">
      <div className="min-w-0 space-y-8">
        <div className="mb-6 flex items-center gap-3">
          <h2 className="text-foreground text-2xl font-bold">Theory & Background</h2>
        </div>

        <div className="prose prose-lg dark:prose-invert max-w-none min-w-0 [&_.katex-display]:max-w-full [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden [&_.katex-display]:py-1 [&_.katex-html]:max-w-full [&_.katex-html]:overflow-x-auto [&_.katex-html]:overflow-y-hidden">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[...safeRawMarkdownRehypePlugins, rehypeKatex]}
            components={{
              h2: ({ ...props }) => <h2 className="text-foreground mt-8 mb-4 text-xl font-semibold" {...props} />,
              h3: ({ ...props }) => <h3 className="text-foreground mt-6 mb-3 text-lg font-semibold" {...props} />,
              h4: ({ ...props }) => <h4 className="text-foreground mt-4 mb-2 font-semibold" {...props} />,
              h5: ({ ...props }) => <h5 className="text-foreground mt-3 mb-2 font-medium" {...props} />,
              p: ({ ...props }) => <p className="text-muted-foreground mb-3 leading-relaxed" {...props} />,
              ul: ({ ...props }) => <ul className="text-muted-foreground mb-4 ml-5 list-disc space-y-1" {...props} />,
              ol: ({ ...props }) => (
                <ol className="text-muted-foreground mb-4 ml-5 list-decimal space-y-1" {...props} />
              ),
              li: ({ ...props }) => <li className="text-sm" {...props} />,
              code: ({ ...props }) => (
                <code className="bg-muted/50 rounded px-1.5 py-0.5 font-mono text-sm" {...props} />
              ),
              pre: ({ ...props }) => <pre className="bg-muted/50 mb-4 overflow-x-auto rounded-lg p-4" {...props} />,
              blockquote: ({ ...props }) => <blockquote className="border-primary border-l-4 pl-4 italic" {...props} />,
              strong: ({ ...props }) => <strong className="text-foreground font-semibold" {...props} />,
              em: ({ ...props }) => <em className="italic" {...props} />,
              a: ({ ...props }) => <a className="text-primary hover:underline" {...props} />,
              table: ({ ...props }) => (
                <div className="mb-4 overflow-x-auto">
                  <table className="w-full border-collapse" {...props} />
                </div>
              ),
              th: ({ ...props }) => (
                <th className="border-border bg-muted/50 border px-4 py-2 text-left font-semibold" {...props} />
              ),
              td: ({ ...props }) => <td className="border-border border px-4 py-2" {...props} />,
              hr: ({ ...props }) => <hr className="border-border my-6 border-t" {...props} />,
              div: ({ className, ...props }) => {
                // Preserve custom div classes from HTML in markdown
                if (className) {
                  return <div className={className} {...props} />;
                }
                return <div {...props} />;
              },
            }}
          >
            {normalizedContent}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
