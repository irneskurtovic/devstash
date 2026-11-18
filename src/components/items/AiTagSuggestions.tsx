"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

import { generateAutoTags } from "@/actions/ai";
import { useIsPro } from "@/components/billing/PlanProvider";
import type { ItemFieldValues } from "@/components/items/ItemFields";
import { Button } from "@/components/ui/button";
import { parseTags } from "@/lib/tags";

interface AiTagSuggestionsProps {
  typeName: string;
  values: ItemFieldValues;
  onAccept: (tag: string) => void;
}

const ICON_BUTTON =
  "inline-flex size-5 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted pointer-coarse:size-9 [&_svg]:size-3.5";

// Pro only: "Suggest Tags" asks the AI for tags from the draft fields; each suggestion can be accepted or rejected.
export function AiTagSuggestions({ typeName, values, onAccept }: AiTagSuggestionsProps) {
  const isPro = useIsPro();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  if (!isPro) return null;

  const current = new Set(parseTags(values.tags).map((tag) => tag.toLowerCase()));
  const visible = suggestions.filter((tag) => !current.has(tag));
  const remove = (tag: string) => setSuggestions((tags) => tags.filter((t) => t !== tag));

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
          toast.error(result.error ?? "Couldn't generate tag suggestions for this item.");
          return;
        }
        if (result.data.length === 0) toast.info("No new tag suggestions for this item.");
        setSuggestions(result.data);
      } catch {
        toast.error("Couldn't generate tag suggestions for this item.");
      }
    });
  }

  return (
    <div className="space-y-2">
      <Button type="button" variant="ghost" size="sm" onClick={suggest} disabled={isPending}>
        {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
        {isPending ? "Suggesting…" : "Suggest Tags"}
      </Button>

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
                    remove(tag);
                  }}
                  aria-label={`Add tag ${tag}`}
                >
                  <Check aria-hidden />
                </button>
                <button
                  type="button"
                  className={`${ICON_BUTTON} hover:text-destructive`}
                  onClick={() => remove(tag)}
                  aria-label={`Dismiss tag ${tag}`}
                >
                  <X aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
