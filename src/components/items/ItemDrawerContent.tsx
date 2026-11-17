import { CodeEditor } from "@/components/items/CodeEditor";
import { MarkdownEditor } from "@/components/items/MarkdownEditor";
import { Skeleton } from "@/components/ui/skeleton";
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
    return (
      <section className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">File</h3>
        <p className="break-all">{detail.fileName}</p>
      </section>
    );
  }

  if (!detail.content) return null;

  if (usesCodeEditor(detail.type.name)) {
    return (
      <section className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Content</h3>
        <CodeEditor value={detail.content} language={detail.language} readOnly ariaLabel="Content" />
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
