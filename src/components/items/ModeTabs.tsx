"use client";

import { cn } from "@/lib/utils";

interface ModeTabsProps<T extends string> {
  tabs: readonly T[];
  active: T;
  onChange: (tab: T) => void;
  tabId: (tab: T) => string;
  panelId: string;
  label: string;
}

// Small tabs for an editor header (Write/Preview, Code/Explain), controlling one shared panel.
export function ModeTabs<T extends string>({ tabs, active, onChange, tabId, panelId, label }: ModeTabsProps<T>) {
  return (
    <div role="tablist" aria-label={label} className="flex items-center gap-1">
      {tabs.map((name) => (
        <button
          key={name}
          type="button"
          role="tab"
          id={tabId(name)}
          aria-selected={active === name}
          aria-controls={panelId}
          onClick={() => onChange(name)}
          className={cn(
            "rounded-md px-2 py-0.5 text-xs font-medium capitalize text-muted-foreground transition-colors hover:text-foreground",
            active === name && "bg-[#27272a] text-foreground",
          )}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
