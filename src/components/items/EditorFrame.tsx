"use client";

import type { ReactNode } from "react";
import { Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

interface EditorFrameProps {
  // Left side of the header, e.g. window dots or Write/Preview tabs.
  start: ReactNode;
  // Small label before the Copy button, e.g. the code language.
  label: string;
  labelClassName?: string;
  // Extra header buttons before Copy, e.g. Explain.
  actions?: ReactNode;
  copyValue: string;
  copyLabel: string;
  invalid?: boolean;
  className?: string;
  children: ReactNode;
}

// Window chrome shared by CodeEditor and MarkdownEditor: dark body, header bar with a label and Copy.
export function EditorFrame({
  start,
  label,
  labelClassName,
  actions,
  copyValue,
  copyLabel,
  invalid,
  className,
  children,
}: EditorFrameProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-[#09090b]",
        invalid && "border-destructive ring-3 ring-destructive/20",
        className,
      )}
    >
      <div className="flex h-9 items-center justify-between gap-2 border-b bg-[#18181b] px-3 pointer-coarse:h-11">
        {start}
        <div className="flex items-center gap-1">
          <span className={cn("font-mono text-xs text-muted-foreground", labelClassName)}>{label}</span>
          {actions}
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => void copyToClipboard(copyValue)}
            disabled={copyValue.length === 0}
            aria-label={copyLabel}
            className="pointer-coarse:-mr-2 pointer-coarse:size-11"
          >
            <Copy />
          </Button>
        </div>
      </div>
      {children}
    </div>
  );
}
