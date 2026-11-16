import { Calendar, FolderOpen } from "lucide-react";

import { ItemDrawerSection } from "@/components/items/ItemDrawerSection";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatItemLongDate } from "@/lib/items";
import type { ItemDetail } from "@/types/item";

interface ItemDrawerMetaProps {
  createdAt: Date;
  detail: ItemDetail | null;
  error: string | null;
}

function DetailRow({ label, date }: { label: string; date: Date | undefined }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{date ? formatItemLongDate(date) : <Skeleton className="h-4 w-28" />}</dd>
    </div>
  );
}

// Collections and dates: read-only in both view and edit mode.
export function ItemDrawerMeta({ createdAt, detail, error }: ItemDrawerMetaProps) {
  return (
    <>
      <ItemDrawerSection title="Collections" icon={<FolderOpen className="size-4" />}>
        {!detail ? (
          !error && <Skeleton className="h-6 w-32" />
        ) : detail.collections.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {detail.collections.map((collection) => (
              <Badge key={collection.id} variant="outline">
                {collection.name}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">Not in any collection.</p>
        )}
      </ItemDrawerSection>

      <ItemDrawerSection title="Details" icon={<Calendar className="size-4" />}>
        <dl className="space-y-2">
          <DetailRow label="Created" date={createdAt} />
          <DetailRow label="Updated" date={detail?.updatedAt} />
        </dl>
      </ItemDrawerSection>
    </>
  );
}
