import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export function Checklist({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("grid content-start gap-3", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-zinc-300">
          <span className="mt-1 grid size-4.5 shrink-0 place-items-center rounded-full bg-green-500/15 text-green-500">
            <Check className="size-3" strokeWidth={3} aria-hidden />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}
