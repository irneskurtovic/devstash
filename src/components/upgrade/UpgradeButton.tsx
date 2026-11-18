"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { setDemoPlan } from "@/actions/billing";
import { HOME_BUTTON_VARIANT_CLASSES } from "@/components/home/HomeLink";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FAILED_MESSAGE = "Couldn't change your plan. Please try again.";

// Demo upgrade: flips the plan to Pro without payment, then goes to the dashboard.
export function UpgradeButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function upgrade() {
    startTransition(async () => {
      try {
        const result = await setDemoPlan("pro");
        if (!result.success) {
          toast.error(result.error ?? FAILED_MESSAGE);
          return;
        }
        toast.success("Welcome to DevStash Pro!");
        router.push("/dashboard");
        // The (app) layout is kept across navigations, so refresh it to pick up the new plan.
        router.refresh();
      } catch {
        toast.error(FAILED_MESSAGE);
      }
    });
  }

  return (
    <Button
      onClick={upgrade}
      disabled={isPending}
      className={cn("mt-auto h-9 w-full rounded-[10px] px-4", HOME_BUTTON_VARIANT_CLASSES.primary)}
    >
      {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
      Upgrade to Pro (demo)
    </Button>
  );
}
