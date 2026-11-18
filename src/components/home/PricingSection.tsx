import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";

import { auth } from "@/auth";

import { BillingPeriodProvider, BillingToggle, ProPrice } from "@/components/home/BillingPeriod";
import { FREE_PLAN, PRO_PLAN, type PricingPlan } from "@/components/home/home-content";
import { HomeButton } from "@/components/home/HomeLink";
import { HomeSection, SectionHeading } from "@/components/home/HomeSection";
import { PlanCard } from "@/components/home/PlanCard";
import { PlanPriceDisplay } from "@/components/home/PlanPriceDisplay";
import { Reveal } from "@/components/home/Reveal";

function PlanCta({ plan, href }: { plan: PricingPlan; href: string }) {
  return (
    <HomeButton href={href} variant={plan.highlighted ? "primary" : "outline"} block className="mt-auto">
      {plan.cta.label}
    </HomeButton>
  );
}

async function ProPlanCtaData() {
  // Auth.js uses crypto before reading cookies, so opt into request time first.
  await connection();
  const session = await auth();
  return <PlanCta plan={PRO_PLAN} href={session?.user ? "/settings" : PRO_PLAN.cta.href} />;
}

// Signed-in users upgrade from Settings; only this button reads the session, so the page stays prerendered.
function ProPlanCta() {
  return (
    <Suspense fallback={<PlanCta plan={PRO_PLAN} href={PRO_PLAN.cta.href} />}>
      <ProPlanCtaData />
    </Suspense>
  );
}

function PricingCard({ plan, price, cta }: { plan: PricingPlan; price: ReactNode; cta?: ReactNode }) {
  return (
    <Reveal className="h-full">
      <PlanCard plan={plan} price={price} cta={cta ?? <PlanCta plan={plan} href={plan.cta.href} />} />
    </Reveal>
  );
}

export function PricingSection() {
  return (
    <BillingPeriodProvider>
      <HomeSection id="pricing">
        <SectionHeading eyebrow="Pricing" title="Start free, upgrade when you need more">
          <BillingToggle />
        </SectionHeading>
        <div className="mx-auto grid max-w-[784px] gap-6 md:grid-cols-2">
          <PricingCard plan={FREE_PLAN} price={<PlanPriceDisplay price={FREE_PLAN.price} />} />
          <PricingCard plan={PRO_PLAN} price={<ProPrice prices={PRO_PLAN.prices} />} cta={<ProPlanCta />} />
        </div>
      </HomeSection>
    </BillingPeriodProvider>
  );
}
