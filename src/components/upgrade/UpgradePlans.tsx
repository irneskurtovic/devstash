import { BillingPeriodProvider, BillingToggle, ProPrice } from "@/components/home/BillingPeriod";
import { FREE_PLAN, PRO_PLAN } from "@/components/home/home-content";
import { PlanCard } from "@/components/home/PlanCard";
import { PlanPriceDisplay } from "@/components/home/PlanPriceDisplay";
import { UpgradeButton } from "@/components/upgrade/UpgradeButton";
import { Button } from "@/components/ui/button";

// Free vs Pro, like the homepage pricing. The Monthly / Yearly choice is visual only in demo mode.
export function UpgradePlans() {
  return (
    <BillingPeriodProvider>
      <div className="flex justify-center">
        <BillingToggle className="mt-0" />
      </div>
      <div className="mx-auto mt-10 grid max-w-[784px] gap-6 md:grid-cols-2">
        <PlanCard
          plan={FREE_PLAN}
          price={<PlanPriceDisplay price={FREE_PLAN.price} />}
          cta={
            <Button variant="outline" disabled className="mt-auto h-9 w-full rounded-[10px] font-semibold">
              Current plan
            </Button>
          }
        />
        <PlanCard plan={PRO_PLAN} price={<ProPrice prices={PRO_PLAN.prices} />} cta={<UpgradeButton />} />
      </div>
      <p className="mx-auto mt-8 max-w-[784px] rounded-lg border border-dashed px-4 py-3 text-center text-sm text-muted-foreground">
        Demo mode — no real payments. Pricing is shown for illustration.
      </p>
    </BillingPeriodProvider>
  );
}
