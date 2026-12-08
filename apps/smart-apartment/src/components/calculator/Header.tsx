"use client";

import { useEffect, useRef, useState } from "react";
import { ASSET } from "@/lib/assets";
import { FLOWPAGES } from "@/lib/runtime";

const NAV = [
  { id: "project", n: "01", label: "פרויקט" },
  { id: "apartments", n: "02", label: "דירות" },
  { id: "prices", n: "03", label: "מחירים" },
  { id: "mortgage", n: "04", label: "משכנתה" },
  { id: "schedule", n: "05", label: "תשלומים" },
  { id: "rental", n: "06", label: "תשואה" },
  { id: "guide", n: "07", label: "מדריך" },
  { id: "report", n: "08", label: "דוח" },
];

/** Advisor header: navy brand bar with the advisor name, and a plain tab row that tracks the chapter on screen. */
export function SiteHeader() {
  const [active, setActive] = useState<string | null>(null);
  const bar = useRef<HTMLUListElement>(null);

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
  }, []);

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
          <a
            href="#consult"
            className="inline-flex min-h-10 shrink-0 items-center rounded-[10px] bg-white px-4 text-[15px] font-bold text-brand-deep transition-colors duration-150 hover:bg-cyan-light"
          >
            לשיחה עם שיראל
          </a>
        </div>
      </div>
      <nav aria-label="פרקי המחשבון" className="border-b border-line bg-surface/95 backdrop-blur">
        <ul ref={bar} className="no-scrollbar mx-auto flex max-w-[1200px] gap-1 overflow-x-auto px-2 md:gap-4 md:px-6">
          {NAV.map((n) => {
            const on = active === n.id;
            return (
              <li key={n.id} className="shrink-0">
                <a
                  href={`#${n.id}`}
                  data-chip={n.id}
                  aria-current={on ? "location" : undefined}
                  className={`relative inline-flex min-h-11 items-center px-2.5 text-[14.5px] font-semibold transition-colors duration-150 after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-t after:transition-colors ${
                    on ? "text-brand-deep after:bg-brand" : "text-ink-2 after:bg-transparent hover:text-brand-deep"
                  }`}
                >
                  {n.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
