import { FileText, ImageIcon } from "lucide-react";

import { ExplainableCodeEditor } from "@/components/items/ExplainableCodeEditor";
import { MarkdownEditor } from "@/components/items/MarkdownEditor";
import { Skeleton } from "@/components/ui/skeleton";
import { formatFileSize } from "@/lib/file-uploads";
import { usesCodeEditor, usesMarkdownEditor } from "@/lib/constants/item-types";
import type { ItemDetail } from "@/types/item";

interface ItemDrawerContentProps {
  detail: ItemDetail | null;
  error: string | null;
}

// The item's main payload: code (snippets, commands), text content, link or file.
export function ItemDrawerContent({ detail, error }: ItemDrawerContentProps) {
  if (error) {
    return <p className="text-destructive">{error}</p>;
  }

  if (!detail) {
    return (
      <section className="space-y-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-40 w-full rounded-lg" />
      </section>
    );
  }

  if (detail.contentType === "URL" && detail.url) {
    return (
      <section className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">URL</h3>
        <a href={detail.url} target="_blank" rel="noopener noreferrer" className="break-all text-primary underline-offset-4 hover:underline">
          {detail.url}
        </a>
      </section>
    );
  }

  if (detail.contentType === "FILE" && detail.fileName) {
    const isImage = detail.type.name === "image";
    return (
      <section className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">{isImage ? "Image" : "File"}</h3>
        <div className="overflow-hidden rounded-lg border bg-muted/30">
          {isImage && detail.fileUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- served by the authenticated download route
            <img
              src={`${detail.fileUrl}?inline=1`}
              alt={detail.title}
              className="max-h-96 w-full bg-black/20 object-contain"
            />
          )}
          <div className="flex items-center gap-3 p-3">
            {isImage ? (
              <ImageIcon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            ) : (
              <FileText className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            )}
            <div className="min-w-0">
              <p className="break-all text-sm font-medium">{detail.fileName}</p>
              {detail.fileSize !== null && (
                <p className="text-xs text-muted-foreground">{formatFileSize(detail.fileSize)}</p>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!detail.content) return null;

  if (usesCodeEditor(detail.type.name)) {
    return (
      <section className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Content</h3>
        <ExplainableCodeEditor
          // A new item or a saved edit starts without an explanation.
          key={`${detail.id}:${new Date(detail.updatedAt).getTime()}`}
          itemId={detail.id}
          typeName={detail.type.name}
          title={detail.title}
          language={detail.language}
          value={detail.content}
        />
      </section>
    );
  }

  if (usesMarkdownEditor(detail.type.name)) {
    return (
      <section className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Content</h3>
        <MarkdownEditor value={detail.content} readOnly />
      </section>
    );
  }

  return (
    <section className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">Content</h3>
      <pre className="max-h-96 overflow-auto rounded-lg border bg-muted/40 p-4 font-mono text-xs leading-relaxed">
        <code>{detail.content}</code>
      </pre>
    </section>
  );
}
