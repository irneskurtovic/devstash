"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import { setDemoPlan } from "@/actions/billing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MAX_COLLECTIONS, MAX_ITEMS } from "@/lib/constants/plan";
import { cn } from "@/lib/utils";
import type { DemoPlan } from "@/types/billing";

interface BillingSettingsProps {
  isPro: boolean;
  itemCount: number;
  collectionCount: number;
}

const SUCCESS_MESSAGES: Record<DemoPlan, string> = {
  pro: "Welcome to DevStash Pro!",
  free: "Switched to Free",
};

function UsageLine({ count, limit, noun }: { count: number; limit: number; noun: string }) {
  const full = count >= limit;
  return (
    <li className={cn(full && "text-warning")}>
      {count}/{limit} {noun}
      {full && <span> · {count > limit ? "over the Free limit" : "limit reached"}</span>}
    </li>
  );
}

// Which records a Free user can't add more of, e.g. "items or collections".
function blockedNouns(itemCount: number, collectionCount: number): string | null {
  const nouns = [itemCount >= MAX_ITEMS && "items", collectionCount >= MAX_COLLECTIONS && "collections"].filter(Boolean);
  return nouns.length > 0 ? nouns.join(" or ") : null;
}

// Current plan and usage, with the demo switch between Free and Pro (no real payments).
export function BillingSettings({ isPro, itemCount, collectionCount }: BillingSettingsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const blocked = blockedNouns(itemCount, collectionCount);

  function switchPlan(plan: DemoPlan) {
    startTransition(async () => {
      try {
        const result = await setDemoPlan(plan);
        if (!result.success) {
          toast.error(result.error ?? "Couldn't change your plan.");
          return;
        }
        toast.success(SUCCESS_MESSAGES[plan]);
        // Re-renders the server components, so the session, limits and locks pick up the new plan.
        router.refresh();
      } catch {
        toast.error("Couldn't change your plan. Please try again.");
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Current plan</span>
            {isPro ? (
              <Badge className="bg-linear-to-br from-blue-500 to-indigo-500 text-white">Pro</Badge>
            ) : (
              <Badge variant="outline">Free</Badge>
            )}
          </div>
          {isPro ? (
            <p className="text-sm text-muted-foreground">Unlimited items and collections</p>
          ) : (
            <ul className="text-sm text-muted-foreground">
              <UsageLine count={itemCount} limit={MAX_ITEMS} noun="items" />
              <UsageLine count={collectionCount} limit={MAX_COLLECTIONS} noun="collections" />
            </ul>
          )}
        </div>

        {isPro ? (
          <Button variant="outline" onClick={() => switchPlan("free")} disabled={isPending}>
            {isPending && <Loader2 className="animate-spin" aria-hidden />}
            Switch back to Free
          </Button>
        ) : (
          <Button onClick={() => switchPlan("pro")} disabled={isPending}>
            {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
            Upgrade to Pro (demo)
          </Button>
        )}
      </div>

      {!isPro && blocked && (
        <p className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/5 px-4 py-3 text-sm text-warning">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            You can&apos;t add more {blocked} on Free. Existing ones are kept; upgrade to Pro to add more.
          </span>
        </p>
      )}

      <p className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
        Demo mode — no real payments. Pricing is shown for illustration.
      </p>
    </div>
  );
}
