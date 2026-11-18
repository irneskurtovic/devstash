import { connection } from "next/server";

import { auth } from "@/auth";
import { PlanSync } from "@/components/billing/PlanProvider";
import { getUsageOwnerId } from "@/lib/db/items";
import { getUserUsage } from "@/lib/usage";
import type { ClientPlan } from "@/types/billing";

// Not worth breaking every page over: on failure the dialogs allow creating and the server still checks.
async function loadLimits(userId: string, isPro: boolean): Promise<Omit<ClientPlan, "isPro">> {
  try {
    return await getUserUsage(await getUsageOwnerId(userId), isPro);
  } catch (error) {
    console.error("Loading plan usage failed", error);
    return { canCreateItem: true, canCreateCollection: true };
  }
}

// Passes the signed-in user's plan and whether they can create more to PlanProvider (render behind
// <Suspense>). The jwt callback re-reads the plan from the database, so it reflects setDemoPlan after
// a refresh. Limits count the records' owner, like the createItem / createCollection checks.
export async function PlanLoader() {
  // Auth.js uses crypto before reading cookies, so opt into request time first.
  await connection();
  const session = await auth();
  if (!session?.user) return null;

  const { id, isPro } = session.user;
  const { canCreateItem, canCreateCollection } = await loadLimits(id, isPro);
  return <PlanSync isPro={isPro} canCreateItem={canCreateItem} canCreateCollection={canCreateCollection} />;
}
