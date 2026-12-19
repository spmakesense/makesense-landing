"use client";

import { useEffect, useRef, useState } from "react";
import { ASSET } from "@/lib/assets";
import { FLOWPAGES } from "@/lib/runtime";
import { NAV as ALL_NAV, PARTS } from "@/lib/calculator/parts";
import { useCalculator } from "@/lib/calculator/store";
import { goToSection, SectionLink } from "./SectionLink";

/** Advisor header: navy brand bar with the advisor name, and a plain tab row that tracks the chapter on screen. */
export function SiteHeader() {
  const [active, setActive] = useState<string | null>(null);
  const bar = useRef<HTMLUListElement>(null);
  const part = useCalculator((s) => s.part);
  const view = useCalculator((s) => s.setupView);
  // Questionnaire mode has no part-1 chapters to jump to.
  const NAV = ALL_NAV.filter((n) => n.part === part && !(part === "setup" && view === "wizard"));

  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part, view]);

  // Keep the active chip visible inside the horizontally scrolling bar (phones).
  useEffect(() => {
    if (!active || !bar.current) return;
    const el = bar.current.querySelector<HTMLElement>(`[data-chip="${active}"]`);
    if (!el) return;
    const box = bar.current.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.left < box.left || r.right > box.right) bar.current.scrollBy({ left: r.left - box.left - box.width / 2 + r.width / 2, behavior: "smooth" });
  }, [active]);

  return (
    <header className={`no-print ${FLOWPAGES ? "relative" : "sticky"} top-0 z-30`}>
      <div className="bg-brand-deep text-white">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-3 px-4 md:h-16 md:px-8">
          <a href="#top" className="flex min-w-0 items-center gap-3" aria-label="שיראל פרגר, יועץ משכנתאות — לראש העמוד">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ASSET.logoMarkWhite} alt="" width={1534} height={565} className="h-6 w-auto shrink-0 md:h-8" />
            <span className="h-7 w-px bg-white/25" aria-hidden />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[15px] font-bold md:text-[16px]">שיראל פרגר</span>
              <span className="hidden text-[12.5px] text-white/75 sm:block">יועץ משכנתאות · דירה בהנחה</span>
            </span>
          </a>
          <span className="flex shrink-0 items-center gap-1">
          {!FLOWPAGES && (
            <a href="/mortgage-guide" className="hidden min-h-10 items-center rounded-full px-4 text-[15px] font-semibold text-white/90 hover:bg-white/10 sm:inline-flex">
              מדריך משכנתה
            </a>
          )}
          <a
            href="#consult"
            className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-white px-5 text-[15px] font-bold text-brand-deep transition-colors duration-150 hover:bg-cyan-light"
          >
            לשיחה עם שיראל
          </a>
          </span>
        </div>
      </div>
      <nav aria-label="פרקי המחשבון" className="border-b border-line bg-surface/95 backdrop-blur">
        <ul ref={bar} className="no-scrollbar mx-auto flex max-w-[1200px] items-center gap-1 overflow-x-auto px-2 md:gap-3 md:px-6">
          <li className="shrink-0 py-1.5 pe-1 md:pe-2">
            {/* Which part of the page is shown; the other part is one tap away. */}
            <span className="inline-flex rounded-full bg-cyan-light p-0.5" data-testid="header-parts">
              {PARTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={p.id === part}
                  onClick={() => goToSection(p.id)}
                  className={`min-h-9 rounded-full px-3 text-[13.5px] font-bold transition-colors duration-150 md:px-3 ${
                    p.id === part ? "bg-brand-deep text-white" : "text-ink-2 hover:text-brand-deep"
                  }`}
                >
                  <span className="sr-only">חלק {p.n}: </span>
                  {p.short}
                </button>
              ))}
            </span>
          </li>
          {NAV.map((n) => {
            const on = active === n.id;
            return (
              <li key={n.id} className="shrink-0">
                <SectionLink
                  to={n.id}
                  data-chip={n.id}
                  aria-current={on ? "location" : undefined}
                  className={`relative inline-flex min-h-11 items-center px-2.5 text-[14.5px] font-semibold transition-colors duration-150 after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-t after:transition-colors ${
                    on ? "text-brand-deep after:bg-brand" : "text-ink-2 after:bg-transparent hover:text-brand-deep"
                  }`}
                >
                  {n.label}
                </SectionLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
