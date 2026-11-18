"use client";

import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";

// Staggered delays as full class strings so Tailwind can detect them.
const TAG_DELAYS = ["delay-[400ms]", "delay-[580ms]", "delay-[760ms]", "delay-[940ms]", "delay-[1120ms]", "delay-[1300ms]"];

// The "AI Generated Tags" pop in one by one, as if just generated, when scrolled into view.
export function AiTags({ tags }: { tags: string[] }) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.5, rootMargin: "0px" });

  return (
    <div ref={ref} className="flex flex-wrap gap-2">
      {tags.map((tag, index) => (
        <span
          key={tag}
          className={cn(
            "rounded-full border border-indigo-500/35 bg-indigo-500/12 px-2.5 py-0.5 font-mono text-xs text-indigo-200",
            "motion-safe:transition-[opacity,translate,scale] motion-safe:duration-400",
            TAG_DELAYS[Math.min(index, TAG_DELAYS.length - 1)],
            !inView && "motion-safe:translate-y-1.5 motion-safe:scale-95 motion-safe:opacity-0",
          )}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}
