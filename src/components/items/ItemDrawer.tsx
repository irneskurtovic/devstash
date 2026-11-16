"use client";

import { Calendar, FolderOpen, Tag } from "lucide-react";

import { ItemDrawerActions } from "@/components/items/ItemDrawerActions";
import { ItemDrawerContent } from "@/components/items/ItemDrawerContent";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { itemTypeLabel } from "@/lib/constants/item-types";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { formatItemLongDate } from "@/lib/items";
import { cn } from "@/lib/utils";
import type { ItemDetail, ItemSummary } from "@/types/item";

interface ItemDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  summary: ItemSummary | null;
  detail: ItemDetail | null;
  error: string | null;
}

function Section({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}

function DetailRow({ label, date }: { label: string; date: Date | undefined }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{date ? formatItemLongDate(date) : <Skeleton className="h-4 w-28" />}</dd>
    </div>
  );
}

function DrawerHeader({ summary, detail }: { summary: ItemSummary; detail: ItemDetail | null }) {
  const { icon: Icon, textClass, bgClass } = getItemTypeStyle(summary.type.icon);

  return (
    <SheetHeader className="flex-row items-start gap-3 pr-12">
      <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", bgClass)}>
        <Icon className={cn("size-5", textClass)} aria-hidden />
      </div>
      <div className="min-w-0 space-y-1.5">
        <SheetTitle className="text-lg font-semibold break-words">{summary.title}</SheetTitle>
        <SheetDescription render={<div />} className="flex flex-wrap gap-1.5">
          <Badge variant="secondary">{itemTypeLabel(summary.type.name)}</Badge>
          {detail?.language && <Badge variant="outline">{detail.language}</Badge>}
        </SheetDescription>
      </div>
    </SheetHeader>
  );
}

function DrawerBody({ summary, detail, error }: Omit<ItemDrawerProps, "open" | "onOpenChange"> & { summary: ItemSummary }) {
  return (
    <div className="flex-1 space-y-6 overflow-y-auto px-4 pb-6">
      {summary.description && (
        <Section title="Description">
          <p>{summary.description}</p>
        </Section>
      )}

      <ItemDrawerContent detail={detail} error={error} />

      {summary.tags.length > 0 && (
        <Section title="Tags" icon={<Tag className="size-4" />}>
          <div className="flex flex-wrap gap-1.5">
            {summary.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        </Section>
      )}

      <Section title="Collections" icon={<FolderOpen className="size-4" />}>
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
      </Section>

      <Section title="Details" icon={<Calendar className="size-4" />}>
        <dl className="space-y-2">
          <DetailRow label="Created" date={summary.createdAt} />
          <DetailRow label="Updated" date={detail?.updatedAt} />
        </dl>
      </Section>
    </div>
  );
}

export function ItemDrawer({ open, onOpenChange, summary, detail, error }: ItemDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        {summary && (
          <>
            <DrawerHeader summary={summary} detail={detail} />
            <ItemDrawerActions summary={summary} detail={detail} />
            <DrawerBody summary={summary} detail={detail} error={error} />
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
