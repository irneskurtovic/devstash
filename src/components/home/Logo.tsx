import { Layers } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5 text-lg font-bold text-foreground", className)}>
      <span className="grid size-7.5 place-items-center rounded-lg bg-linear-to-br from-blue-500 to-indigo-500 text-white">
        <Layers className="size-4.5" aria-hidden />
      </span>
      DevStash
    </Link>
  );
}
