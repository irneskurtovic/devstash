import {
  Download,
  File,
  FileCode,
  FileCog,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileType,
  Pin,
  Star,
  type LucideIcon,
} from "lucide-react";

import { ItemDrawerTrigger } from "@/components/items/ItemDrawerTrigger";
import { Button } from "@/components/ui/button";
import { itemFileUrl } from "@/lib/db/items";
import { fileKind, type FileKind } from "@/lib/file-kinds";
import { formatFileSize } from "@/lib/file-uploads";
import { formatItemDate } from "@/lib/items";
import type { ItemSummary } from "@/types/item";

const FILE_KIND_ICONS: Record<FileKind, LucideIcon> = {
  pdf: FileType,
  text: FileText,
  markdown: FileText,
  code: FileCode,
  spreadsheet: FileSpreadsheet,
  config: FileCog,
  image: FileImage,
  other: File,
};

// Name / size / uploaded columns from `sm`; shared with the list header in FileList.
export const FILE_ROW_COLUMNS = "sm:grid sm:grid-cols-[minmax(0,1fr)_6rem_7rem] sm:items-center sm:gap-4";

// One file item in the file list. The row opens the item drawer; the download button sits above that trigger.
export function FileRow({ item }: { item: ItemSummary }) {
  const Icon = FILE_KIND_ICONS[fileKind(item.fileName)];
  const name = item.fileName ?? item.title;

  return (
    <li className="relative isolate flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50">
      <ItemDrawerTrigger item={item} className="rounded-none" />
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#6b7280]/10">
        <Icon className="size-5 text-[#6b7280]" aria-hidden />
      </div>
      <div className={`min-w-0 flex-1 ${FILE_ROW_COLUMNS}`}>
        <p className="flex min-w-0 items-center gap-2 text-sm font-medium">
          <span className="truncate" title={name}>
            {name}
          </span>
          {item.isPinned && <Pin className="size-3.5 shrink-0 text-muted-foreground" aria-label="Pinned" />}
          {item.isFavorite && <Star className="size-3.5 shrink-0 fill-yellow-400 text-yellow-400" aria-label="Favorite" />}
        </p>
        <div className="mt-0.5 flex gap-1.5 text-xs text-muted-foreground sm:contents">
          <span>{item.fileSize !== null ? formatFileSize(item.fileSize) : "—"}</span>
          <span aria-hidden className="sm:hidden">
            ·
          </span>
          <time dateTime={item.createdAt.toISOString()}>{formatItemDate(item.createdAt)}</time>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="relative z-20 shrink-0"
        render={<a href={itemFileUrl(item.id)} download={item.fileName ?? true} aria-label={`Download ${name}`} />}
        nativeButton={false}
      >
        <Download />
      </Button>
    </li>
  );
}
