import type { DEMO_PLANS } from "@/lib/constants/plan";

export type DemoPlan = (typeof DEMO_PLANS)[number];

export interface UserUsage {
  itemCount: number;
  collectionCount: number;
  canCreateItem: boolean;
  canCreateCollection: boolean;
}

export interface SetDemoPlanResult {
  success: boolean;
  data: { isPro: boolean } | null;
  error: string | null;
}

// What the client needs to show locks and limits (enforced on the server regardless).
export interface ClientPlan {
  isPro: boolean;
  canCreateItem: boolean;
  canCreateCollection: boolean;
}
