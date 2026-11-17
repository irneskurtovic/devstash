"use client";

import { useEffect, useState } from "react";

import { getCollectionOptions } from "@/actions/collections";
import type { CollectionOption } from "@/types/collection";

interface CollectionOptionsState {
  options: CollectionOption[];
  loading: boolean;
  error: string | null;
}

// Loads the current user's collections once, when the component using it mounts.
export function useCollectionOptions(): CollectionOptionsState {
  const [state, setState] = useState<CollectionOptionsState>({ options: [], loading: true, error: null });

  useEffect(() => {
    let active = true;
    getCollectionOptions()
      .then((result) => {
        if (!active) return;
        setState({ options: result.data ?? [], loading: false, error: result.success ? null : result.error });
      })
      .catch(() => {
        if (active) setState({ options: [], loading: false, error: "Couldn't load your collections." });
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
