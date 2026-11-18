"use client";

import { useCallback, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";

import { EditorFrame } from "@/components/items/EditorFrame";
import { useEditorPreferences } from "@/components/settings/EditorPreferencesProvider";
import { Skeleton } from "@/components/ui/skeleton";
import { toMonacoLanguage } from "@/lib/code-language";
import { defineEditorThemes, monacoThemeName } from "@/lib/editor-themes";

const MAX_HEIGHT = 400;
const MIN_HEIGHT = { readOnly: 48, editable: 160 };
// Below this width the minimap is hidden even when the preference is on (it eats too much of a phone-width editor).
const MINIMAP_MIN_WIDTH = 500;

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
  const [narrow, setNarrow] = useState(false);
  const languageLabel = language?.trim() || "text";
  const preferences = useEditorPreferences();

  const handleMount: OnMount = useCallback(
    (editor) => {
      const fit = () => setHeight(Math.min(Math.max(editor.getContentHeight(), minHeight), MAX_HEIGHT));
      editor.onDidContentSizeChange(fit);
      fit();
      const measure = () => setNarrow(editor.getLayoutInfo().width < MINIMAP_MIN_WIDTH);
      editor.onDidLayoutChange(measure);
      measure();
    },
    [minHeight],
  );

  return (
    <EditorFrame
      start={<WindowDots />}
      label={languageLabel}
      labelClassName="lowercase"
      copyValue={value}
      copyLabel="Copy code"
      invalid={invalid}
      className={className}
    >
      <Editor
        height={height}
        value={value}
        language={toMonacoLanguage(language)}
        theme={monacoThemeName(preferences.theme)}
        beforeMount={defineEditorThemes}
        onMount={handleMount}
        onChange={(next) => onChange?.(next ?? "")}
        loading={<Skeleton className="h-full w-full rounded-none" />}
        options={{
          readOnly,
          domReadOnly: readOnly,
          ariaLabel,
          fontSize: preferences.fontSize,
          lineHeight: Math.round(preferences.fontSize * 1.5),
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
          minimap: { enabled: preferences.minimap && !narrow },
          wordWrap: preferences.wordWrap ? "on" : "off",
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
          tabSize: preferences.tabSize,
          detectIndentation: false,
          scrollbar: {
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
            useShadows: false,
            alwaysConsumeMouseWheel: false,
          },
        }}
      />
    </EditorFrame>
  );
}
