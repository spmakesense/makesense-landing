"use client";

import type { MouseEvent, ReactNode } from "react";
import { partOf } from "@/lib/calculator/parts";
import { useCalculator } from "@/lib/calculator/store";

/** Scrolls to a chapter, switching to its part of the page first when it is not on screen. */
export function goToSection(id: string) {
  const { part, setPart } = useCalculator.getState();
  const target = partOf(id);
  const scroll = () => {
    // In questionnaire mode the part-1 chapters are not on the page: their links lead to the questionnaire.
    const el =
      id === "setup" || id === "results"
        ? document.getElementById("parts")
        : (document.getElementById(id) ?? (partOf(id) === "setup" ? document.getElementById("wizard") : null));
    el?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    // Move focus for keyboard and screen-reader users without scrolling again.
    if (el) {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
  };
  if (target && target !== part) {
    setPart(target);
    // Wait for the other part to render.
    requestAnimationFrame(() => requestAnimationFrame(scroll));
  } else scroll();
}

export function SectionLink({ to, className, children, ...rest }: { to: string; className?: string; children: ReactNode } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick">) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        goToSection(to);
        history.replaceState(null, "", `#${to}`);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
