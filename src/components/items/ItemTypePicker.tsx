"use client";

import { Lock } from "lucide-react";

import { CREATABLE_ITEM_TYPES, SYSTEM_ITEM_TYPES, type CreatableItemType } from "@/lib/constants/item-types";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";

interface ItemTypePickerProps {
  value: CreatableItemType;
  onChange: (type: CreatableItemType) => void;
  disabled?: boolean;
  // Pro-only types the user can't pick, shown with a lock and a "Pro" label.
  lockedTypes?: readonly CreatableItemType[];
}

const TYPE_ICONS = new Map<string, string>(SYSTEM_ITEM_TYPES.map((type) => [type.name, type.icon]));

// Segmented radio group of the creatable item types, each with its type icon and color.
export function ItemTypePicker({ value, onChange, disabled, lockedTypes = [] }: ItemTypePickerProps) {
  return (
    <div role="radiogroup" aria-label="Item type" className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
      {CREATABLE_ITEM_TYPES.map((name) => {
        const { icon: Icon, textClass } = getItemTypeStyle(TYPE_ICONS.get(name));
        const selected = value === name;
        const locked = lockedTypes.includes(name);
        return (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={locked ? `${name} (requires Pro)` : undefined}
            title={locked ? "Requires Pro" : undefined}
            disabled={disabled || locked}
            onClick={() => onChange(name)}
            className={cn(
              "relative flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-xs capitalize transition-colors",
              "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50",
              "disabled:hover:bg-transparent",
              selected ? "border-foreground/40 bg-muted text-foreground" : "text-muted-foreground",
            )}
          >
            {locked ? (
              <Lock className="size-4" aria-hidden />
            ) : (
              <Icon className={cn("size-4", textClass)} aria-hidden />
            )}
            {name}
            {locked && (
              <span className="absolute top-0.5 right-0.5 rounded-sm bg-muted px-1 text-[9px] leading-tight font-semibold tracking-wide uppercase">
                Pro
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
