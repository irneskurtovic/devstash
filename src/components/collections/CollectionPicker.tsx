"use client";

import { ChevronsUpDown, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCollectionOptions } from "@/hooks/use-collection-options";
import type { CollectionOption } from "@/types/collection";

interface CollectionPickerProps {
  id: string;
  value: CollectionOption[];
  onChange: (value: CollectionOption[]) => void;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
}

function triggerText(loading: boolean, count: number): string {
  if (count > 0) return `${count} selected`;
  return loading ? "Loading collections…" : "Select collections";
}

// Multi-select of the user's collections; selected ones show as removable badges.
export function CollectionPicker({ id, value, onChange, disabled, invalid, describedBy }: CollectionPickerProps) {
  const { options, loading, error } = useCollectionOptions();
  const selectedIds = new Set(value.map((collection) => collection.id));

  function toggle(collection: CollectionOption, checked: boolean) {
    onChange(checked ? [...value, collection] : value.filter(({ id: selectedId }) => selectedId !== collection.id));
  }

  return (
    <div className="space-y-2">
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={disabled}
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              className="w-full justify-between font-normal"
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
            />
          }
        >
          <span className={value.length === 0 ? "text-muted-foreground" : undefined}>
            {triggerText(loading, value.length)}
          </span>
          <ChevronsUpDown className="text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="max-h-64">
          {loading ? (
            <p className="px-2 py-1.5 text-sm text-muted-foreground">Loading collections…</p>
          ) : error ? (
            <p className="px-2 py-1.5 text-sm text-destructive">{error}</p>
          ) : options.length === 0 ? (
            <p className="px-2 py-1.5 text-sm text-muted-foreground">No collections yet</p>
          ) : (
            options.map((collection) => (
              <DropdownMenuCheckboxItem
                key={collection.id}
                checked={selectedIds.has(collection.id)}
                onCheckedChange={(checked) => toggle(collection, checked)}
              >
                <span className="truncate">{collection.name}</span>
              </DropdownMenuCheckboxItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Selected collections">
          {value.map((collection) => (
            <li key={collection.id}>
              <Badge variant="secondary" className="max-w-full gap-1 pr-1">
                <span className="truncate">{collection.name}</span>
                <button
                  type="button"
                  onClick={() => toggle(collection, false)}
                  disabled={disabled}
                  aria-label={`Remove ${collection.name}`}
                  className="rounded-full p-0.5 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
