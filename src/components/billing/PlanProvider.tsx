"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import type { ClientPlan } from "@/types/billing";

interface PlanContextValue {
  plan: ClientPlan;
  setPlan: (plan: ClientPlan) => void;
}

// Until the plan streams in: Free, with creating allowed (the server rejects it if over the limit).
const INITIAL_PLAN: ClientPlan = { isPro: false, canCreateItem: true, canCreateCollection: true };

const PlanContext = createContext<PlanContextValue | null>(null);

// Only used to show locks and limits in the UI; the server enforces the plan on every request.
export function usePlan(): ClientPlan {
  return useContext(PlanContext)?.plan ?? INITIAL_PLAN;
}

export function useIsPro(): boolean {
  return usePlan().isPro;
}

// PlanSync fills in the real plan once it streams in, so the layout doesn't wait on it.
export function PlanProvider({ children }: { children: React.ReactNode }) {
  const [plan, setPlan] = useState<ClientPlan>(INITIAL_PLAN);
  const value = useMemo(() => ({ plan, setPlan }), [plan]);

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

// Rendered by PlanLoader with the current plan and limits (again after each router.refresh()).
export function PlanSync({ isPro, canCreateItem, canCreateCollection }: ClientPlan) {
  const setPlan = useContext(PlanContext)?.setPlan;

  useEffect(() => {
    setPlan?.({ isPro, canCreateItem, canCreateCollection });
  }, [setPlan, isPro, canCreateItem, canCreateCollection]);

  return null;
}
