"use client";

import { useEffect } from "react";
import { toast } from "sonner";

interface ActionState {
  rateLimited?: boolean;
  error: string | null;
}

/** Shows rate-limit errors from a server action as a toast (once per new state). */
export function useRateLimitToast(state: ActionState) {
  useEffect(() => {
    if (state.rateLimited && state.error) toast.error(state.error);
  }, [state]);
}
