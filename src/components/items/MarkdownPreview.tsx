import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

// Links always open in a new tab without access to this window. Raw HTML is never rendered.
const MARKDOWN_COMPONENTS: Components = {
  a: ({ href, title, children }) => (
    <a href={href} title={title} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
};

interface MarkdownPreviewProps {
  value: string;
  minHeightClass: string;
  emptyText?: string;
}

// Rendered GitHub Flavored Markdown in editor body styles; grows up to 400px, then scrolls.
export function MarkdownPreview({ value, minHeightClass, emptyText = "Nothing to preview." }: MarkdownPreviewProps) {
  return (
    <div className={cn("max-h-[400px] overflow-y-auto px-4 py-3", minHeightClass)}>
      {value.trim() ? (
        <div className="markdown-preview">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
            {value}
          </ReactMarkdown>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      )}
    </div>
  );
}
