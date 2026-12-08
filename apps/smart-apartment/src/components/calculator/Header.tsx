"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "../ui";
import { ASSET } from "@/lib/assets";
import { FLOWPAGES } from "@/lib/runtime";

const NAV = [
  { id: "project", n: "01", label: "פרויקט" },
  { id: "apartments", n: "02", label: "דירות" },
  { id: "prices", n: "03", label: "מחירים" },
  { id: "mortgage", n: "04", label: "משכנתה" },
  { id: "rental", n: "05", label: "תשואה" },
  { id: "guide", n: "06", label: "מדריך" },
  { id: "report", n: "07", label: "דוח" },
];

/** Floating header. On every width it carries a chapter bar that tracks the chapter on screen. */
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
    <header className={`no-print ${FLOWPAGES ? "relative" : "sticky"} top-0 z-30 px-2 pt-2 md:px-4`}>
      <div className="mx-auto max-w-[1200px] rounded-[18px] border border-line/80 bg-surface/90 shadow-soft backdrop-blur-md">
        <div className="flex h-14 items-center justify-between gap-3 px-3 md:h-16 md:px-5">
          <a href="#top" className="flex shrink-0 items-center" aria-label="MAKE SENSE — לראש העמוד">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ASSET.logoMarkBlue} alt="MAKE SENSE" width={1534} height={565} className="h-8 w-auto md:h-9" />
          </a>
          <Button href="#consult" className="!min-h-10 !rounded-[12px] !px-4 text-[15px]">
            לתיאום פגישה
          </Button>
        </div>
        <nav aria-label="פרקי המחשבון" className="border-t border-line/70">
          <ul ref={bar} className="no-scrollbar flex gap-1 overflow-x-auto px-2 py-1.5 md:justify-center">
            {NAV.map((n) => {
              const on = active === n.id;
              return (
                <li key={n.id} className="shrink-0">
                  <a
                    href={`#${n.id}`}
                    data-chip={n.id}
                    aria-current={on ? "location" : undefined}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold transition-colors duration-150 ${
                      on ? "bg-brand text-white" : "text-ink-2 hover:bg-cyan-light hover:text-brand-deep"
                    }`}
                  >
                    <span className={`tabular text-[12px] font-bold ${on ? "text-white/80" : "text-teal"}`}>{n.n}</span>
                    {n.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
