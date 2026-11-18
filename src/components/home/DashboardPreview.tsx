import { HeroPanel } from "@/components/home/HeroPanel";
import { PREVIEW_CARDS, typeStyle } from "@/components/home/home-content";
import { itemTypeLabel, SYSTEM_ITEM_TYPES } from "@/lib/constants/item-types";
import { cn } from "@/lib/utils";

// Simplified, decorative dashboard: type sidebar and item cards with type-colored tops.
export function DashboardPreview() {
  return (
    <HeroPanel label="...with DevStash">
      <div
        aria-hidden
        className="grid h-70 overflow-hidden rounded-[10px] border bg-background text-[11px] min-[420px]:grid-cols-[112px_1fr] md:h-80"
      >
        <div className="hidden flex-col gap-1.5 border-r bg-sidebar px-2.5 py-3 text-muted-foreground min-[420px]:flex">
          <div className="mb-2 h-2.5 w-3/5 rounded bg-zinc-700" />
          {SYSTEM_ITEM_TYPES.map((type, index) => (
            <div
              key={type.name}
              className={cn(
                "flex items-center gap-1.5 rounded-[5px] px-1 py-0.5",
                index === 0 && "bg-white/5 text-foreground",
              )}
            >
              <span className={cn("size-2 rounded-xs", typeStyle(type.name).dotClass)} />
              {itemTypeLabel(type.name)}
            </div>
          ))}
        </div>
        <div className="p-3">
          <div className="mb-3 flex h-6.5 items-center justify-between rounded-md border px-2 text-zinc-500">
            Search…<kbd className="font-mono text-[10px]">⌘K</kbd>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PREVIEW_CARDS.map((card) => (
              <div key={card.title} className="overflow-hidden rounded-md border bg-sidebar">
                <div className={cn("h-0.75", typeStyle(card.type).dotClass)} />
                <div className="flex flex-col gap-1.5 p-2">
                  <b className="truncate font-semibold">{card.title}</b>
                  <i className="h-1.25 rounded-full bg-zinc-800" />
                  <i className="h-1.25 w-3/5 rounded-full bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </HeroPanel>
  );
}
