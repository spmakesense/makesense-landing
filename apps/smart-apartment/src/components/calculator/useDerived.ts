"use client";

import { useMemo } from "react";
import { deriveCalculator } from "@/lib/calculator/derive";
import { useCalculator } from "@/lib/calculator/store";
import type { Issue } from "@/engine";

export function useDerived() {
  const project = useCalculator((s) => s.project);
  const defaults = useCalculator((s) => s.defaults);
  const apartments = useCalculator((s) => s.apartments);
  const finance = useCalculator((s) => s.finance);
  const acquisition = useCalculator((s) => s.acquisition);
  const schedule = useCalculator((s) => s.schedule);
  const rental = useCalculator((s) => s.rental);
  const selectedApartmentId = useCalculator((s) => s.selectedApartmentId);
  const isExample = useCalculator((s) => s.isExample);
  return useMemo(
    () => deriveCalculator({ project, defaults, apartments, finance, acquisition, schedule, rental, selectedApartmentId, isExample }),
    [project, defaults, apartments, finance, acquisition, schedule, rental, selectedApartmentId, isExample],
  );
}

export function issueFor(issues: Issue[] | undefined, field: string): string | null {
  const i = issues?.find((x) => x.field === field && x.severity === "error");
  return i ? i.message : null;
}
