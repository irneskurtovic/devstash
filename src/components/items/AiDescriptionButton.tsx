"use client";

import { useTransition } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { generateDescription } from "@/actions/ai";
import { useIsPro } from "@/components/billing/PlanProvider";
import type { ItemFieldValues } from "@/components/items/ItemFields";
import { Button } from "@/components/ui/button";
import { parseTags } from "@/lib/tags";

interface AiDescriptionButtonProps {
  typeName: string;
  values: ItemFieldValues;
  fileName?: string | null;
  onGenerated: (description: string) => void;
}

const FAILED = "Couldn't generate a description for this item.";

// Small, muted AI buttons in field label rows (Describe, Suggest Tags).
export const AI_BUTTON_CLASS = "text-muted-foreground hover:text-foreground pointer-coarse:h-9";

// Pro only: writes a 1–2 sentence description from the draft fields and fills the Description field.
export function AiDescriptionButton({ typeName, values, fileName, onGenerated }: AiDescriptionButtonProps) {
  const isPro = useIsPro();
  const [isPending, startTransition] = useTransition();

  if (!isPro) return null;

  function generate() {
    if (!values.title.trim() && !fileName?.trim()) {
      toast.error("Add a title first.");
      return;
    }
    startTransition(async () => {
      try {
        const result = await generateDescription({
          typeName,
          title: values.title,
          content: values.content,
          url: values.url,
          language: values.language,
          fileName,
          tags: parseTags(values.tags),
        });
        if (!result.success || !result.data) {
          toast.error(result.error ?? FAILED);
          return;
        }
        onGenerated(result.data);
      } catch {
        toast.error(FAILED);
      }
    });
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      onClick={generate}
      disabled={isPending}
      title="Write a short description with AI from the title and content"
      className={AI_BUTTON_CLASS}
    >
      {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
      {isPending ? "Describing…" : "Describe"}
    </Button>
  );
}
