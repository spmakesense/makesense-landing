"use client";

import { useCalculator } from "@/lib/calculator/store";
import { useDerived } from "./useDerived";

export function ApartmentPicker({ label }: { label: string }) {
  const select = useCalculator((s) => s.selectApartment);
  const derived = useDerived();
  const selectedId = derived.selected?.apt.id;
  return (
    <fieldset>
      <legend className="mb-2 text-[15px] font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {derived.apartments.map((a) => {
          const active = a.apt.id === selectedId;
          return (
            <label
              key={a.apt.id}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-[10px] border px-4 text-[15px] font-semibold transition-colors duration-150 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-turquoise ${
                active ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink hover:border-brand"
              }`}
            >
              <input type="radio" name={`picker-${label}`} className="sr-only" checked={active} onChange={() => select(a.apt.id)} />
              {a.title}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
