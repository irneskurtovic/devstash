"use client";

import { useRef, type ReactNode } from "react";

import { useChaosAnimation } from "@/hooks/use-chaos-animation";

// Animated box for the floating tool icons rendered by ChaosPanel.
export function ChaosField({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useChaosAnimation(ref);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className="relative h-70 overflow-hidden rounded-[10px] bg-background bg-[linear-gradient(rgb(255_255_255/0.025)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.025)_1px,transparent_1px)] bg-size-[24px_24px] md:h-80"
    >
      {children}
    </div>
  );
}
