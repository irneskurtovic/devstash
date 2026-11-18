import { Search } from "lucide-react";

interface SearchTriggerProps {
  onClick?: () => void;
  disabled?: boolean;
}

// Looks like the top bar's search input; opens the command palette.
export function SearchTrigger({ onClick, disabled }: SearchTriggerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Search items and collections"
      aria-keyshortcuts="Meta+K Control+K"
      className="relative flex h-9 w-full min-w-0 max-w-md items-center rounded-lg border border-input bg-transparent pr-12 pl-8 text-left text-sm text-muted-foreground transition-colors outline-none hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-wait dark:bg-input/30"
    >
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
      <span className="truncate sm:hidden">Search…</span>
      <span className="hidden truncate sm:inline">Search items and collections...</span>
      <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border bg-muted px-1.5 font-mono text-xs sm:block">
        ⌘K
      </kbd>
    </button>
  );
}
