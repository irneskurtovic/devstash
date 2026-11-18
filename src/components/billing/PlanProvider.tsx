"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import type { ClientPlan } from "@/types/billing";

interface PlanContextValue {
  plan: ClientPlan;
  // False until PlanSync has delivered the real plan.
  loaded: boolean;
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

// Whether the real plan has streamed in yet, so plan-specific UI doesn't flash the Free default.
export function usePlanLoaded(): boolean {
  return useContext(PlanContext)?.loaded ?? false;
}

// PlanSync fills in the real plan once it streams in, so the layout doesn't wait on it.
export function PlanProvider({ children }: { children: React.ReactNode }) {
  const [plan, setPlanState] = useState<ClientPlan | null>(null);
  const value = useMemo(
    () => ({ plan: plan ?? INITIAL_PLAN, loaded: plan !== null, setPlan: setPlanState }),
    [plan],
  );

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
