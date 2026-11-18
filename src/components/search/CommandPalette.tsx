"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Folder } from "lucide-react";

import { SearchTrigger } from "@/components/search/SearchTrigger";
import { useItemDrawer } from "@/components/items/ItemDrawerProvider";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandList,
  CommandItem,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useWorkspacePaths } from "@/components/workspace/WorkspaceProvider";
import { itemTypeSingularLabel } from "@/lib/constants/item-types";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { searchPalette } from "@/lib/search";
import { cn } from "@/lib/utils";
import type { SearchCollection, SearchData, SearchItem } from "@/types/search";

interface CommandPaletteProps {
  data: SearchData;
}

const itemValue = (id: string) => `item:${id}`;
const collectionValue = (id: string) => `collection:${id}`;

function ItemResult({ item }: { item: SearchItem }) {
  const { icon: Icon, textClass, bgClass } = getItemTypeStyle(item.type.icon);
  return (
    <>
      <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md", bgClass)}>
        <Icon className={cn("size-4", textClass)} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate">{item.title}</span>
        {item.preview && <span className="block truncate text-xs text-muted-foreground">{item.preview}</span>}
      </span>
      <span className="shrink-0 text-xs text-muted-foreground">{itemTypeSingularLabel(item.type.name)}</span>
    </>
  );
}

function CollectionResult({ collection }: { collection: SearchCollection }) {
  return (
    <>
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted">
        <Folder className="size-4 text-muted-foreground" aria-hidden />
      </span>
      <span className="min-w-0 flex-1 truncate">{collection.name}</span>
      <span className="shrink-0 text-xs text-muted-foreground">
        {collection.itemCount} {collection.itemCount === 1 ? "item" : "items"}
      </span>
    </>
  );
}

// Global Cmd+K / Ctrl+K palette. Searches the preloaded data on the client (no requests while typing);
// items open in the item drawer, collections navigate to their page.
export function CommandPalette({ data }: CommandPaletteProps) {
  const router = useRouter();
  const { openItem } = useItemDrawer();
  const paths = useWorkspacePaths();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const results = useMemo(() => searchPalette(data, query), [data, query]);
  const firstResult = results.items[0]
    ? itemValue(results.items[0].id)
    : results.collections[0]
      ? collectionValue(results.collections[0].id)
      : "";

  // Opening the palette and every new set of results start with the best match highlighted.
  const highlightKey = open ? firstResult : "";
  const [selected, setSelected] = useState(highlightKey);
  const [highlightedFor, setHighlightedFor] = useState(highlightKey);
  if (highlightedFor !== highlightKey) {
    setHighlightedFor(highlightKey);
    setSelected(highlightKey);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      setOpen((current) => !current);
      setQuery("");
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    setQuery("");
  }

  function selectItem(item: SearchItem) {
    handleOpenChange(false);
    openItem(item);
  }

  function selectCollection(collection: SearchCollection) {
    handleOpenChange(false);
    router.push(paths.collection(collection.id));
  }

  const hasResults = results.items.length > 0 || results.collections.length > 0;

  return (
    <>
      <SearchTrigger onClick={() => setOpen(true)} />
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent showCloseButton={false} className="top-[20%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">Search your items and collections.</DialogDescription>
          <Command shouldFilter={false} loop value={selected} onValueChange={setSelected}>
            <CommandInput value={query} onValueChange={setQuery} placeholder="Search items and collections..." />
            <CommandList className="max-h-[min(24rem,60dvh)]">
              {!hasResults && (
                <CommandEmpty>{query.trim() ? "No results found." : "Nothing to search yet."}</CommandEmpty>
              )}
              {results.items.length > 0 && (
                <CommandGroup heading="Items">
                  {results.items.map((item) => (
                    <CommandItem key={item.id} value={itemValue(item.id)} onSelect={() => selectItem(item)}>
                      <ItemResult item={item} />
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {results.collections.length > 0 && (
                <CommandGroup heading="Collections">
                  {results.collections.map((collection) => (
                    <CommandItem
                      key={collection.id}
                      value={collectionValue(collection.id)}
                      onSelect={() => selectCollection(collection)}
                    >
                      <CollectionResult collection={collection} />
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
