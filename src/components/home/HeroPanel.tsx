import type { ReactNode } from "react";

export function HeroPanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="w-full rounded-[14px] border bg-zinc-900/60 p-4">
      <p className="mb-3 font-mono text-[13px] text-zinc-400">{label}</p>
      {children}
    </div>
  );
}
