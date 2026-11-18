"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";

import { useIsPro, usePlanLoaded } from "@/components/billing/PlanProvider";
import { Button } from "@/components/ui/button";

// Quiet "Upgrade" link in the top bar for Free users; hidden for Pro and until the plan is known.
export function UpgradeNavButton() {
  const isPro = useIsPro();
  const loaded = usePlanLoaded();
  if (!loaded || isPro) return null;

  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-muted-foreground"
      render={<Link href="/upgrade" aria-label="Upgrade to Pro" />}
      nativeButton={false}
    >
      <Sparkles aria-hidden />
      <span className="hidden sm:inline">Upgrade</span>
    </Button>
  );
}
