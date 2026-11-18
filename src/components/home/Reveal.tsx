"use client";

import type { ReactNode } from "react";

import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

// Fades and lifts its children in the first time they scroll into view. Content is only hidden
// once the client has found it off screen, so it stays visible without JS and on #hash loads.
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const { ref, inView, armed } = useInView<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={cn(
        "motion-safe:transition-[opacity,translate] motion-safe:duration-700 motion-safe:ease-out",
        armed && !inView && "motion-safe:translate-y-6 motion-safe:opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
