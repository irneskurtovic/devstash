"use client";

import { createContext, use, useState, type ReactNode } from "react";

import type { BillingPeriod, PlanPrice } from "@/components/home/home-content";
import { PlanPriceDisplay } from "@/components/home/PlanPriceDisplay";
import { cn } from "@/lib/utils";

const BillingPeriodContext = createContext<{
  period: BillingPeriod;
  setPeriod: (period: BillingPeriod) => void;
} | null>(null);

function useBillingPeriod() {
  const context = use(BillingPeriodContext);
  if (!context) throw new Error("useBillingPeriod must be used inside BillingPeriodProvider");
  return context;
}

// Shares the Monthly / Yearly choice between the toggle and the Pro price.
export function BillingPeriodProvider({ children }: { children: ReactNode }) {
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  return <BillingPeriodContext value={{ period, setPeriod }}>{children}</BillingPeriodContext>;
}

const OPTIONS: { period: BillingPeriod; label: string }[] = [
  { period: "monthly", label: "Monthly" },
  { period: "yearly", label: "Yearly" },
];

export function BillingToggle({ className }: { className?: string }) {
  const { period, setPeriod } = useBillingPeriod();

  return (
    <div role="group" aria-label="Billing period" className={cn("mt-7 inline-flex gap-1 rounded-full border bg-sidebar p-1", className)}>
      {OPTIONS.map((option) => {
        const active = option.period === period;
        return (
          <button
            key={option.period}
            type="button"
            aria-pressed={active}
            onClick={() => setPeriod(option.period)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4.5 py-1.75 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active ? "bg-zinc-800 text-foreground ring-1 ring-border ring-inset" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
            {option.period === "yearly" && (
              <span className="rounded-full bg-green-500/15 px-1.75 text-[11px] text-green-500">Save 25%</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function ProPrice({ prices }: { prices: Record<BillingPeriod, PlanPrice> }) {
  const { period } = useBillingPeriod();
  return <PlanPriceDisplay price={prices[period]} />;
}
