import Link from "next/link";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

// Shown on /upgrade to users who already have Pro.
export function ProActiveNotice() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border bg-sidebar px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-linear-to-br from-blue-500 to-indigo-500 text-white">
        <Sparkles className="size-6" aria-hidden />
      </span>
      <h1 className="text-xl font-bold tracking-tight">You&apos;re on Pro</h1>
      <p className="text-sm text-muted-foreground">
        You have unlimited items and collections, plus file and image uploads.
      </p>
      <Button variant="outline" className="mt-2" render={<Link href="/settings" />} nativeButton={false}>
        Manage your plan in Settings
      </Button>
    </div>
  );
}
