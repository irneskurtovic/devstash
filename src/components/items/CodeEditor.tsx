"use client";

import { useCallback, useState } from "react";
import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import { Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toMonacoLanguage } from "@/lib/code-language";
import { cn } from "@/lib/utils";

const THEME_NAME = "devstash-dark";
const MAX_HEIGHT = 400;
const MIN_HEIGHT = { readOnly: 48, editable: 160 };

interface CodeEditorProps {
  value: string;
  // Free-text item language, e.g. "ts" or "bash"; mapped to a Monaco language for highlighting.
  language?: string | null;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  ariaLabel?: string;
  invalid?: boolean;
  className?: string;
}

// Matches the app's dark palette (main #09090b, sidebar #18181b, borders #27272a).
const defineTheme: BeforeMount = (monaco) => {
  monaco.editor.defineTheme(THEME_NAME, {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#09090b",
      "editor.lineHighlightBackground": "#18181b",
      "editor.lineHighlightBorder": "#00000000",
      "editorLineNumber.foreground": "#52525b",
      "editorLineNumber.activeForeground": "#a1a1aa",
      "editorGutter.background": "#09090b",
      "editorWidget.background": "#18181b",
      "editorWidget.border": "#27272a",
      "scrollbar.shadow": "#00000000",
      "scrollbarSlider.background": "#3f3f4680",
      "scrollbarSlider.hoverBackground": "#52525bb3",
      "scrollbarSlider.activeBackground": "#71717acc",
    },
  });
};

function WindowDots() {
  return (
    <div className="flex items-center gap-1.5" aria-hidden>
      <span className="size-3 rounded-full bg-[#ff5f57]" />
      <span className="size-3 rounded-full bg-[#febc2e]" />
      <span className="size-3 rounded-full bg-[#28c840]" />
    </div>
  );
}

// Monaco editor in a macOS-style window: grows with its content up to 400px, then scrolls.
export function CodeEditor({ value, language, onChange, readOnly = false, ariaLabel, invalid, className }: CodeEditorProps) {
  const minHeight = readOnly ? MIN_HEIGHT.readOnly : MIN_HEIGHT.editable;
  const [height, setHeight] = useState(minHeight);
  const languageLabel = language?.trim() || "text";

  const handleMount: OnMount = useCallback(
    (editor) => {
      const fit = () => setHeight(Math.min(Math.max(editor.getContentHeight(), minHeight), MAX_HEIGHT));
      editor.onDidContentSizeChange(fit);
      fit();
    },
    [minHeight],
  );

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
        <WindowDots />
        <div className="flex items-center gap-1">
          <span className="font-mono text-xs text-muted-foreground lowercase">{languageLabel}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={handleCopy}
            disabled={value.length === 0}
            aria-label="Copy code"
          >
            <Copy />
          </Button>
        </div>
      </div>
      <Editor
        height={height}
        value={value}
        language={toMonacoLanguage(language)}
        theme={THEME_NAME}
        beforeMount={defineTheme}
        onMount={handleMount}
        onChange={(next) => onChange?.(next ?? "")}
        loading={<Skeleton className="h-full w-full rounded-none" />}
        options={{
          readOnly,
          domReadOnly: readOnly,
          ariaLabel,
          fontSize: 13,
          lineHeight: 20,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          overviewRulerLanes: 0,
          hideCursorInOverviewRuler: true,
          overviewRulerBorder: false,
          folding: false,
          lineNumbersMinChars: 3,
          renderLineHighlight: readOnly ? "none" : "line",
          padding: { top: 12, bottom: 12 },
          automaticLayout: true,
          fixedOverflowWidgets: true,
          contextmenu: !readOnly,
          tabSize: 2,
          scrollbar: {
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
            useShadows: false,
            alwaysConsumeMouseWheel: false,
          },
        }}
      />
    </div>
  );
}
