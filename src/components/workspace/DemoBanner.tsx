import Link from "next/link";
import { Eye } from "lucide-react";

import { Button } from "@/components/ui/button";

// Top of every /demo page: explains the read-only showcase and points guests to their own workspace.
export function DemoBanner() {
  return (
    <div
      role="region"
      aria-label="Demo notice"
      className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b bg-primary/5 px-4 py-2.5 text-sm"
    >
      <p className="flex min-w-0 flex-1 items-center gap-2 text-muted-foreground">
        <Eye className="size-4 shrink-0 text-primary" aria-hidden />
        <span>You&apos;re viewing a read-only demo. Sign up to create your own workspace.</span>
      </p>
      <div className="flex shrink-0 items-center gap-2">
        <Button size="sm" variant="ghost" className="pointer-coarse:h-11" render={<Link href="/sign-in" />} nativeButton={false}>
          Sign in
        </Button>
        <Button size="sm" className="pointer-coarse:h-11" render={<Link href="/register" />} nativeButton={false}>
          Sign up
        </Button>
      </div>
    </div>
  );
}
