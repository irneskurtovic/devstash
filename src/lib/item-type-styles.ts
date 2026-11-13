import {
  Code,
  File,
  Image,
  Link,
  Sparkles,
  StickyNote,
  Terminal,
  type LucideIcon,
} from "lucide-react";

interface ItemTypeStyle {
  icon: LucideIcon;
  textClass: string;
}

// Keyed by the Lucide icon name stored on the item type.
export const ITEM_TYPE_STYLES: Record<string, ItemTypeStyle> = {
  Code: { icon: Code, textClass: "text-[#3b82f6]" },
  Sparkles: { icon: Sparkles, textClass: "text-[#8b5cf6]" },
  Terminal: { icon: Terminal, textClass: "text-[#f97316]" },
  StickyNote: { icon: StickyNote, textClass: "text-[#fde047]" },
  Link: { icon: Link, textClass: "text-[#10b981]" },
  File: { icon: File, textClass: "text-[#6b7280]" },
  Image: { icon: Image, textClass: "text-[#ec4899]" },
};

export const DEFAULT_ITEM_TYPE_STYLE: ItemTypeStyle = {
  icon: File,
  textClass: "text-muted-foreground",
};
