import type { ReactNode } from "react";

import { Checklist } from "@/components/home/Checklist";
import type { PricingPlan } from "@/components/home/home-content";
import { cn } from "@/lib/utils";

interface PlanCardProps {
  plan: PricingPlan;
  price: ReactNode;
  cta: ReactNode;
}

// A pricing plan: name, price, features and a call to action. Shared by the homepage and /upgrade.
export function PlanCard({ plan, price, cta }: PlanCardProps) {
  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-[14px] border bg-sidebar p-8",
        plan.highlighted &&
          "border-indigo-500/60 bg-[radial-gradient(80%_60%_at_50%_0%,rgb(99_102_241/0.16),transparent_70%)] shadow-2xl shadow-indigo-500/25",
      )}
    >
      {plan.highlighted && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-linear-to-br from-blue-500 to-indigo-500 px-3 py-1 text-xs font-bold whitespace-nowrap text-white">
          Most Popular
        </span>
      )}
      <h3 className="text-xl font-bold tracking-tight">{plan.name}</h3>
      {price}
      <Checklist items={plan.features} className="mb-7" />
      {cta}
    </article>
  );
}
