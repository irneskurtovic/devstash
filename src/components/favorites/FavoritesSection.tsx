import type { ReactNode } from "react";

interface FavoritesSectionProps {
  title: string;
  count: number;
  emptyText: string;
  children: ReactNode;
}

// Icon / title / badge / date columns, shared by the item and collection rows.
export const FAVORITE_ROW_CLASS =
  "relative isolate grid grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-x-3 px-3 py-1.5 transition-colors hover:bg-muted/40 sm:grid-cols-[1rem_minmax(0,1fr)_auto_4rem]";

// A compact, terminal-style list of favorites with a heading and count.
export function FavoritesSection({ title, count, emptyText, children }: FavoritesSectionProps) {
  return (
    <section className="space-y-2 font-mono">
      <h2 className="flex items-baseline gap-2 px-3 text-xs font-medium tracking-wider text-muted-foreground uppercase">
        {title}
        <span className="text-muted-foreground/60">({count})</span>
      </h2>
      {count > 0 ? (
        <ul className="divide-y divide-border/60 border-y border-border/60 text-sm">{children}</ul>
      ) : (
        <p className="px-3 text-sm text-muted-foreground">{emptyText}</p>
      )}
    </section>
  );
}
