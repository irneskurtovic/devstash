"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export interface ToggleResult {
  success: boolean;
  error: string | null;
}

export interface OptimisticToggleOptions {
  // The saved state from the server (props); the optimistic value wins until it catches up.
  value: boolean;
  save: (next: boolean) => Promise<ToggleResult>;
  onSaved?: (next: boolean) => void;
  messages: { on: string; off: string; failed: string };
}

export interface OptimisticToggle {
  value: boolean;
  pending: boolean;
  toggle: () => Promise<void>;
}

// Optimistic boolean toggle: flips immediately, reverts with an error toast on failure,
// and refreshes server data on success.
export function useOptimisticToggle({ value, save, onSaved, messages }: OptimisticToggleOptions): OptimisticToggle {
  const router = useRouter();
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [savedValue, setSavedValue] = useState(value);

  // New server state (e.g. after router.refresh) replaces the optimistic value.
  if (savedValue !== value) {
    setSavedValue(value);
    setOptimistic(null);
  }

  const current = optimistic ?? value;

  async function toggle() {
    if (pending) return;
    const next = !current;
    setOptimistic(next);
    setPending(true);

    let result: ToggleResult;
    try {
      result = await save(next);
    } catch {
      result = { success: false, error: messages.failed };
    }
    setPending(false);

    if (!result.success) {
      setOptimistic(null);
      toast.error(result.error ?? messages.failed);
      return;
    }

    toast.success(next ? messages.on : messages.off);
    onSaved?.(next);
    router.refresh();
  }

  return { value: current, pending, toggle };
}
