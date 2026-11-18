"use server";

import { auth } from "@/auth";
import { DEMO_PLANS } from "@/lib/constants/plan";
import { setUserPro } from "@/lib/db/plan";
import type { DemoPlan, SetDemoPlanResult } from "@/types/billing";

const isDemoPlan = (plan: unknown): plan is DemoPlan => DEMO_PLANS.includes(plan as DemoPlan);

// Demo billing: switches the signed-in user's own plan without any payment.
export async function setDemoPlan(plan: DemoPlan): Promise<SetDemoPlanResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, data: null, error: "You're not signed in." };
  if (!isDemoPlan(plan)) return { success: false, data: null, error: "Choose a valid plan." };

  const isPro = plan === "pro";
  try {
    const updated = await setUserPro(session.user.id, isPro);
    if (!updated) return { success: false, data: null, error: "Your account could not be found." };
    return { success: true, data: { isPro }, error: null };
  } catch (error) {
    console.error("Changing the demo plan failed", error);
    return { success: false, data: null, error: "Couldn't change your plan. Please try again." };
  }
}
