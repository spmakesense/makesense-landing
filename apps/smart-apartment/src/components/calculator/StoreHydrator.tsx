"use client";

import { useEffect, useState } from "react";
import { useCalculator } from "@/lib/calculator/store";

/** Restores the visitor's draft from browser storage after mount (avoids SSR hydration mismatch). */
export function useStoreHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        setHydrated(true);
      }
    };
    const unsub = useCalculator.persist.onFinishHydration(finish);
    try {
      void Promise.resolve(useCalculator.persist.rehydrate()).finally(finish);
    } catch {
      finish();
    }
    return unsub;
  }, []);
  return hydrated;
}

export function StoreHydrator() {
  useStoreHydrated();
  return null;
}
