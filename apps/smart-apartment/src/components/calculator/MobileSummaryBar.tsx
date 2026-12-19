"use client";

import { SectionLink } from "./SectionLink";

import { ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";
import { fmtILS } from "@/lib/format";
import { useDerived } from "./useDerived";

/**
 * Phones and tablets: once the hero is off screen, a slim bar keeps the selected apartment's price and monthly payment
 * in view while the visitor edits the form further down. Values come from the engine (useDerived), never computed here.
 */
export function MobileSummaryBar() {
  const derived = useDerived();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("top");
    const end = document.getElementById("consult");
    if (!hero) return;
    let heroGone = false;
    let atEnd = false;
    const update = () => setShow(heroGone && !atEnd);
    const io1 = new IntersectionObserver(([e]) => {
      heroGone = !e!.isIntersecting;
      update();
    });
    const io2 = new IntersectionObserver(([e]) => {
      atEnd = e!.isIntersecting;
      update();
    });
    io1.observe(hero);
    if (end) io2.observe(end);
    return () => {
      io1.disconnect();
      io2.disconnect();
    };
  }, []);

  const sel = derived.selected;
  if (!sel) return null;
  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={`no-print pb-safe fixed inset-x-0 bottom-0 z-30 px-3 pb-3 transition-transform duration-200 lg:hidden ${show ? "translate-y-0" : "translate-y-[120%]"}`}
    >
      <SectionLink
        to="mortgage"
        className="mx-auto flex max-w-[560px] items-center gap-3 rounded-full border border-sky/40 bg-brand-deep/95 py-2 ps-6 pe-2 text-white shadow-raised backdrop-blur-md"
        aria-label={`${sel.title}: מחיר ${fmtILS(sel.effectivePrice)}, החזר חודשי ${fmtILS(sel.funding?.monthlyPayment)}. מעבר לפרק המשכנתה`}
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12px] font-bold text-sky">{sel.title}</span>
          <span className="tabular block text-[19px] font-black leading-tight text-white">{fmtILS(sel.effectivePrice)}</span>
        </span>
        <span className="text-end">
          <span className="block text-[12px] text-white/70">החזר חודשי</span>
          <span className="tabular block text-[17px] font-extrabold leading-tight text-white">{fmtILS(sel.funding?.monthlyPayment)}</span>
        </span>
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-brand-deep">
          <ChevronUp className="size-5" />
        </span>
      </SectionLink>
    </div>
  );
}
