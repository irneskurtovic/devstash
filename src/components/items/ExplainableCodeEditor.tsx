"use client";

import { useId, useState, useTransition } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { explainCode, explainDemoItem } from "@/actions/ai";
import { useIsPro } from "@/components/billing/PlanProvider";
import { CodeEditor } from "@/components/items/CodeEditor";
import { MarkdownPreview } from "@/components/items/MarkdownPreview";
import { ModeTabs } from "@/components/items/ModeTabs";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

const TABS = ["code", "explain"] as const;
type Tab = (typeof TABS)[number];

const FAILED = "Couldn't explain this code.";

interface ExplainableCodeEditorProps {
  itemId: string;
  typeName: string;
  title: string;
  language: string | null;
  value: string;
}

// Read-only code in the item drawer with an "Explain" button: for Pro users in the app, and for
// everyone in the read-only demo (guest limits; the server reads the code itself). The explanation
// lives in state (not saved), so switching Code/Explain tabs never re-requests; reopening starts fresh.
export function ExplainableCodeEditor({ itemId, typeName, title, language, value }: ExplainableCodeEditorProps) {
  const isPro = useIsPro();
  const { readOnly } = useWorkspace();
  const canExplain = readOnly || isPro;
  const baseId = useId();
  const [explanation, setExplanation] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("code");
  const [isPending, startTransition] = useTransition();
  const tabId = (name: Tab) => `${baseId}-${name}-tab`;
  const panelId = `${baseId}-panel`;

  function explain() {
    startTransition(async () => {
      try {
        const result = readOnly
          ? await explainDemoItem(itemId)
          : await explainCode({ typeName, title, language, content: value });
        if (!result.success || !result.data) {
          toast.error(result.error ?? FAILED);
          return;
        }
        setExplanation(result.data);
        setTab("explain");
      } catch {
        toast.error(FAILED);
      }
    });
  }

  const explainButton =
    canExplain && explanation === null ? (
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={explain}
        disabled={isPending}
        aria-label={isPending ? "Explaining code" : "Explain code with AI"}
        title="Explain this code with AI"
        className="text-muted-foreground hover:text-foreground pointer-coarse:h-11"
      >
        {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
        Explain
      </Button>
    ) : null;

  const hasExplanation = explanation !== null;

  return (
    <CodeEditor
      value={value}
      language={language}
      readOnly
      ariaLabel="Content"
      actions={explainButton}
      tabs={
        hasExplanation ? (
          <ModeTabs tabs={TABS} active={tab} onChange={setTab} tabId={tabId} panelId={panelId} label="Code view" />
        ) : undefined
      }
      panelId={hasExplanation ? panelId : undefined}
      panelLabelledBy={hasExplanation ? tabId(tab) : undefined}
      altView={hasExplanation && tab === "explain" ? <MarkdownPreview value={explanation} minHeightClass="min-h-12" /> : undefined}
    />
  );
}
