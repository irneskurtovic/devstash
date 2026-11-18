import type { PlanPrice } from "@/components/home/home-content";

export function PlanPriceDisplay({ price }: { price: PlanPrice }) {
  return (
    <>
      <p className="mt-4 mb-1.5 flex items-baseline gap-1" aria-live="polite">
        <span className="text-[46px] leading-none font-extrabold tracking-tighter">{price.amount}</span>
        <span className="text-muted-foreground">{price.period}</span>
      </p>
      <p className="mb-6 text-sm text-zinc-500">{price.note}</p>
    </>
  );
}
