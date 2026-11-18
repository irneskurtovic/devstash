"use client";

import { useId, useState } from "react";

import { EditorFrame } from "@/components/items/EditorFrame";
import { MarkdownPreview } from "@/components/items/MarkdownPreview";
import { ModeTabs } from "@/components/items/ModeTabs";

const TABS = ["write", "preview"] as const;
type Tab = (typeof TABS)[number];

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

  return (
    <EditorFrame
      start={
        readOnly ? (
          <span className="text-xs font-medium text-muted-foreground">Preview</span>
        ) : (
          <ModeTabs tabs={TABS} active={activeTab} onChange={setTab} tabId={tabId} panelId={panelId} label="Editor mode" />
        )
      }
      label="markdown"
      copyValue={value}
      copyLabel="Copy content"
      invalid={invalid}
      className={className}
    >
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
    </EditorFrame>
  );
}
