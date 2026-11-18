"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

import { generateAutoTags } from "@/actions/ai";
import { useIsPro } from "@/components/billing/PlanProvider";
import { AI_BUTTON_CLASS } from "@/components/items/AiDescriptionButton";
import type { ItemFieldValues } from "@/components/items/ItemFields";
import { Button } from "@/components/ui/button";
import { parseTags } from "@/lib/tags";

const FAILED = "Couldn't generate tag suggestions for this item.";

export interface TagSuggestions {
  enabled: boolean;
  isPending: boolean;
  suggest: () => void;
  // Suggestions the item doesn't have yet.
  visible: string[];
  dismiss: (tag: string) => void;
}

// Pro only: asks the AI for tags from the draft fields. Shared by the button and the suggestion list.
export function useTagSuggestions(typeName: string, values: ItemFieldValues): TagSuggestions {
  const isPro = useIsPro();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  const current = new Set(parseTags(values.tags).map((tag) => tag.toLowerCase()));
  const visible = suggestions.filter((tag) => !current.has(tag));
  const dismiss = (tag: string) => setSuggestions((tags) => tags.filter((t) => t !== tag));

  function suggest() {
    if (!values.title.trim()) {
      toast.error("Add a title first.");
      return;
    }
    startTransition(async () => {
      try {
        const result = await generateAutoTags({
          typeName,
          title: values.title,
          description: values.description,
          content: values.content,
          url: values.url,
          language: values.language,
          tags: parseTags(values.tags),
        });
        if (!result.success || !result.data) {
          toast.error(result.error ?? FAILED);
          return;
        }
        if (result.data.length === 0) toast.info("No new tag suggestions for this item.");
        setSuggestions(result.data);
      } catch {
        toast.error(FAILED);
      }
    });
  }

  return { enabled: isPro, isPending, suggest, visible, dismiss };
}

// "Suggest Tags" button for the Tags label row.
export function SuggestTagsButton({ suggestions }: { suggestions: TagSuggestions }) {
  if (!suggestions.enabled) return null;
  const { isPending, suggest } = suggestions;

  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      onClick={suggest}
      disabled={isPending}
      title="Suggest tags with AI from the title and content"
      className={AI_BUTTON_CLASS}
    >
      {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
      {isPending ? "Suggesting…" : "Suggest Tags"}
    </Button>
  );
}

const ICON_BUTTON =
  "inline-flex size-5 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted pointer-coarse:size-9 [&_svg]:size-3.5";

interface TagSuggestionListProps {
  suggestions: TagSuggestions;
  onAccept: (tag: string) => void;
}

// Suggested tags under the Tags input, each with accept and dismiss buttons.
export function TagSuggestionList({ suggestions, onAccept }: TagSuggestionListProps) {
  if (!suggestions.enabled) return null;
  const { visible, dismiss } = suggestions;

  return (
    <div aria-live="polite">
      {visible.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Suggested tags">
          {visible.map((tag) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-primary/40 py-0.5 pr-1 pl-2.5 text-xs"
            >
              <Sparkles className="size-3 text-muted-foreground" aria-hidden />
              <span>{tag}</span>
              <button
                type="button"
                className={`${ICON_BUTTON} hover:text-emerald-500`}
                onClick={() => {
                  onAccept(tag);
                  dismiss(tag);
                }}
                aria-label={`Add tag ${tag}`}
              >
                <Check aria-hidden />
              </button>
              <button
                type="button"
                className={`${ICON_BUTTON} hover:text-destructive`}
                onClick={() => dismiss(tag)}
                aria-label={`Dismiss tag ${tag}`}
              >
                <X aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
