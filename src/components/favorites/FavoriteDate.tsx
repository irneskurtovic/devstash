import { formatItemDate } from "@/lib/items";

// Right-aligned "favorited" date, hidden on narrow screens.
export function FavoriteDate({ date }: { date: Date }) {
  return (
    <time dateTime={date.toISOString()} className="hidden text-right text-xs text-muted-foreground sm:block">
      {formatItemDate(date)}
    </time>
  );
}
