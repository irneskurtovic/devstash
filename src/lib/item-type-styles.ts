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

export interface ItemTypeStyle {
  icon: LucideIcon;
  textClass: string;
  borderClass: string;
  bgClass: string;
}

// Keyed by the Lucide icon name stored on the item type.
// Full class strings are listed so Tailwind can detect them.
export const ITEM_TYPE_STYLES: Record<string, ItemTypeStyle> = {
  Code: { icon: Code, textClass: "text-[#3b82f6]", borderClass: "border-l-[#3b82f6]", bgClass: "bg-[#3b82f6]/10" },
  Sparkles: { icon: Sparkles, textClass: "text-[#8b5cf6]", borderClass: "border-l-[#8b5cf6]", bgClass: "bg-[#8b5cf6]/10" },
  Terminal: { icon: Terminal, textClass: "text-[#f97316]", borderClass: "border-l-[#f97316]", bgClass: "bg-[#f97316]/10" },
  StickyNote: { icon: StickyNote, textClass: "text-[#fde047]", borderClass: "border-l-[#fde047]", bgClass: "bg-[#fde047]/10" },
  Link: { icon: Link, textClass: "text-[#10b981]", borderClass: "border-l-[#10b981]", bgClass: "bg-[#10b981]/10" },
  File: { icon: File, textClass: "text-[#6b7280]", borderClass: "border-l-[#6b7280]", bgClass: "bg-[#6b7280]/10" },
  Image: { icon: Image, textClass: "text-[#ec4899]", borderClass: "border-l-[#ec4899]", bgClass: "bg-[#ec4899]/10" },
};

export const DEFAULT_ITEM_TYPE_STYLE: ItemTypeStyle = {
  icon: File,
  textClass: "text-muted-foreground",
  borderClass: "border-l-border",
  bgClass: "bg-muted",
};

export function getItemTypeStyle(icon: string | undefined): ItemTypeStyle {
  return (icon && ITEM_TYPE_STYLES[icon]) || DEFAULT_ITEM_TYPE_STYLE;
}
