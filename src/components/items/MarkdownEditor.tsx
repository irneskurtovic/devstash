"use client";

import { useId, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Tab = "write" | "preview";

interface MarkdownEditorProps {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  id?: string;
  ariaLabel?: string;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
}

// Links in user content always open in a new tab without access to this window.
const MARKDOWN_COMPONENTS: Components = {
  a: ({ href, title, children }) => (
    <a href={href} title={title} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
};

function MarkdownPreview({ value, minHeightClass }: { value: string; minHeightClass: string }) {
  return (
    <div className={cn("max-h-[400px] overflow-y-auto px-4 py-3", minHeightClass)}>
      {value.trim() ? (
        <div className="markdown-preview">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
            {value}
          </ReactMarkdown>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Nothing to preview.</p>
      )}
    </div>
  );
}

// Markdown editor in the same window chrome as CodeEditor: Write/Preview tabs when editable,
// preview only when read-only. Grows with its content up to 400px, then scrolls.
export function MarkdownEditor({
  value,
  onChange,
  readOnly = false,
  id,
  ariaLabel,
  invalid,
  describedBy,
  className,
}: MarkdownEditorProps) {
  const baseId = useId();
  const [tab, setTab] = useState<Tab>(readOnly ? "preview" : "write");
  const activeTab: Tab = readOnly ? "preview" : tab;
  const tabId = (name: Tab) => `${baseId}-${name}-tab`;
  const panelId = `${baseId}-panel`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-[#09090b]",
        invalid && "border-destructive ring-3 ring-destructive/20",
        className,
      )}
    >
      <div className="flex h-9 items-center justify-between border-b bg-[#18181b] px-3">
        {readOnly ? (
          <span className="text-xs font-medium text-muted-foreground">Preview</span>
        ) : (
          <div role="tablist" aria-label="Editor mode" className="flex items-center gap-1">
            {(["write", "preview"] as const).map((name) => (
              <button
                key={name}
                type="button"
                role="tab"
                id={tabId(name)}
                aria-selected={activeTab === name}
                aria-controls={panelId}
                onClick={() => setTab(name)}
                className={cn(
                  "rounded-md px-2 py-0.5 text-xs font-medium capitalize text-muted-foreground transition-colors hover:text-foreground",
                  activeTab === name && "bg-[#27272a] text-foreground",
                )}
              >
                {name}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-1">
          <span className="font-mono text-xs text-muted-foreground">markdown</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={handleCopy}
            disabled={value.length === 0}
            aria-label="Copy content"
          >
            <Copy />
          </Button>
        </div>
      </div>

      <div id={panelId} role={readOnly ? undefined : "tabpanel"} aria-labelledby={readOnly ? undefined : tabId(activeTab)}>
        {activeTab === "write" ? (
          <textarea
            id={id}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            spellCheck={false}
            aria-label={ariaLabel}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            placeholder="Write Markdown…"
            className="block max-h-[400px] min-h-40 w-full resize-none overflow-y-auto bg-transparent px-4 py-3 font-mono text-[13px] leading-5 outline-none field-sizing-content placeholder:text-muted-foreground"
          />
        ) : (
          <MarkdownPreview value={value} minHeightClass={readOnly ? "min-h-12" : "min-h-40"} />
        )}
      </div>
    </div>
  );
}
