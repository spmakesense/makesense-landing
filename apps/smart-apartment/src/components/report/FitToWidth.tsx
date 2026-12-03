"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Shows a fixed-width document (the A4 report) scaled down to fit a narrower container, the way a PDF
 * viewer fits a page to a phone screen. Never scales up. Printing always uses the real size.
 */
export function FitToWidth({ width, children }: { width: number; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    const update = () => {
      const available = el.clientWidth;
      if (available > 0) setScale(Math.min(1, available / width));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={outer} className="w-full">
      <div
        data-fit-scale={scale.toFixed(3)}
        style={{ width, "--fit": scale } as CSSProperties}
        className="mx-auto [zoom:var(--fit)] print:w-auto! print:[zoom:1]"
      >
        {children}
      </div>
    </div>
  );
}
