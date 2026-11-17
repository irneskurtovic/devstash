import type { ReactNode } from "react";

import { FILE_ROW_COLUMNS } from "@/components/items/FileRow";

// Bordered list of FileRows with a Name / Size / Uploaded header (from `sm`).
export function FileList({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <div className="hidden items-center gap-3 border-b bg-muted/30 px-4 py-2 text-xs font-medium text-muted-foreground sm:flex">
        <span className="w-9 shrink-0" aria-hidden />
        <div className={`flex-1 ${FILE_ROW_COLUMNS}`}>
          <span>Name</span>
          <span>Size</span>
          <span>Uploaded</span>
        </div>
        <span className="w-8 shrink-0" aria-hidden />
      </div>
      <ul className="divide-y">{children}</ul>
    </div>
  );
}
