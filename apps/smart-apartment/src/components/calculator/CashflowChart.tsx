"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { CashflowPoint } from "@/engine";
import { fmtILS } from "@/lib/format";

/**
 * Continuous line chart of the monthly housing cost by month since signing: rent + mortgage, and mortgage alone.
 * Lines are steps (a payment changes on a month boundary). Time runs left to right; labels are Hebrew.
 * `interactive` adds a hover/tap read-out; the report uses the static version.
 */
export function CashflowChart({
  points,
  deliveryMonth,
  show,
  interactive = true,
  width: fixedWidth,
  height: fixedHeight,
}: {
  points: CashflowPoint[];
  deliveryMonth: number;
  show: "both" | "mortgage";
  interactive?: boolean;
  /** Fixed drawing size (the report). Without it the chart follows its container, so text stays readable on phones. */
  width?: number;
  height?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [cw, setCw] = useState(720);
  useLayoutEffect(() => {
    if (fixedWidth || !wrap.current) return;
    const el = wrap.current;
    const ro = new ResizeObserver(() => setCw(Math.max(300, Math.round(el.clientWidth))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [fixedWidth]);
  const width = fixedWidth ?? cw;
  const height = fixedHeight ?? (width < 520 ? 240 : 300);
  const titleId = useId();
  const pad = { top: 18, right: 12, bottom: 34, left: width < 520 ? 58 : 72 };
  const w = width - pad.left - pad.right;
  const h = height - pad.top - pad.bottom;
  const last = points[points.length - 1]?.month ?? 1;
  const maxV = Math.max(1, ...points.map((p) => (show === "both" ? p.total : p.mortgage).toNumber()));
  const step = niceStep(maxV / 4);
  const top = Math.ceil(maxV / step) * step;
  const x = (m: number) => pad.left + (m / last) * w;
  const y = (v: number) => pad.top + h - (v / top) * h;

  const path = (get: (p: CashflowPoint) => number) =>
    points
      .map((p, i) => {
        const yy = y(get(p)).toFixed(1);
        if (i === 0) return `M${x(p.month).toFixed(1)},${yy}`;
        return `H${x(p.month).toFixed(1)}V${yy}`;
      })
      .join("");

  const yTicks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const xEvery = last > 48 || width < 520 ? 12 : 6;
  const xTicks = Array.from({ length: Math.floor(last / xEvery) + 1 }, (_, i) => i * xEvery);
  const hp = hover !== null ? points[hover] : null;

  const onMove = (clientX: number, rect: DOMRect) => {
    const mx = ((clientX - rect.left) / rect.width) * width;
    const m = Math.round(((mx - pad.left) / w) * last);
    setHover(Math.min(Math.max(m, 0), last));
  };

  return (
    <div className="relative" ref={wrap}>
      {interactive && (
        <p className="mb-2 min-h-[44px] rounded-[10px] bg-page px-3 py-2 text-[13.5px] leading-snug" aria-live="polite" data-testid="cashflow-readout">
          {hp ? (
            <>
              <span className="font-bold text-brand-deep">חודש {hp.month}{hp.month >= deliveryMonth ? " · אחרי המסירה" : ""}: </span>
              {show === "both" && (
                <>
                  סה״כ <strong className="tabular">{fmtILS(hp.total)}</strong> (שכירות {fmtILS(hp.rent)} + משכנתה {fmtILS(hp.mortgage)})
                </>
              )}
              {show === "mortgage" && (
                <>
                  משכנתה <strong className="tabular">{fmtILS(hp.mortgage)}</strong>
                </>
              )}
            </>
          ) : (
            <span className="text-ink-2">העבירו את העכבר או געו בגרף כדי לראות את הסכום בכל חודש.</span>
          )}
        </p>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full touch-pan-y select-none"
        role="img"
        aria-labelledby={titleId}
        direction="ltr"
        onPointerMove={interactive ? (e) => onMove(e.clientX, e.currentTarget.getBoundingClientRect()) : undefined}
        onPointerDown={interactive ? (e) => onMove(e.clientX, e.currentTarget.getBoundingClientRect()) : undefined}
        onPointerLeave={interactive ? () => setHover(null) : undefined}
      >
        <title id={titleId}>
          {show === "both" ? "תשלום חודשי: שכירות ומשכנתה" : "החזר משכנתה חודשי"} לפי חודש מחתימת החוזה, מסירה בחודש {deliveryMonth}
        </title>
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={pad.left + w} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeWidth={1} />
            <text x={pad.left - 8} y={y(t) + 4} textAnchor="end" fontSize={11.5} fill="var(--color-ink-2)">
              {fmtShort(t)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={t} x={x(t)} y={pad.top + h + 18} textAnchor="middle" fontSize={11.5} fill="var(--color-ink-2)">
            {t}
          </text>
        ))}
        <text x={pad.left + w} y={height - 2} textAnchor="end" fontSize={11} fill="var(--color-ink-2)">
          חודשים מחתימת החוזה
        </text>
        {/* Delivery: rent stops here. */}
        <rect x={x(deliveryMonth)} y={pad.top} width={Math.max(0, pad.left + w - x(deliveryMonth))} height={h} fill="var(--color-cyan-light)" opacity={0.45} />
        <line x1={x(deliveryMonth)} x2={x(deliveryMonth)} y1={pad.top} y2={pad.top + h} stroke="var(--color-brand)" strokeDasharray="4 4" />
        <text x={x(deliveryMonth) + 6} y={pad.top + 12} fontSize={11.5} fontWeight={700} fill="var(--color-brand-deep)">
          מסירה
        </text>
        {show === "both" && <path d={path((p) => p.total.toNumber())} fill="none" stroke="var(--color-brand-deep)" strokeWidth={3} strokeLinejoin="round" />}
        <path
          d={path((p) => p.mortgage.toNumber())}
          fill="none"
          stroke={show === "both" ? "var(--color-sky)" : "var(--color-brand-deep)"}
          strokeWidth={show === "both" ? 2.5 : 3}
          strokeDasharray={show === "both" ? "6 4" : undefined}
          strokeLinejoin="round"
        />
        {hp && (
          <g>
            <line x1={x(hp.month)} x2={x(hp.month)} y1={pad.top} y2={pad.top + h} stroke="var(--color-ink-2)" strokeWidth={1} />
            {show === "both" && <circle cx={x(hp.month)} cy={y(hp.total.toNumber())} r={4.5} fill="var(--color-brand-deep)" />}
            <circle cx={x(hp.month)} cy={y(hp.mortgage.toNumber())} r={4} fill={show === "both" ? "var(--color-sky)" : "var(--color-brand-deep)"} />
          </g>
        )}
      </svg>
      <div aria-hidden className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-2">
        {show === "both" && (
          <span className="flex items-center gap-2">
            <span className="inline-block h-[3px] w-6 rounded bg-brand-deep" />
            שכירות + משכנתה
          </span>
        )}
        <span className="flex items-center gap-2">
          <span className={`inline-block w-6 ${show === "both" ? "border-t-[3px] border-dashed border-sky" : "h-[3px] rounded bg-brand-deep"}`} />
          משכנתה בלבד
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-3 w-4 rounded-[2px] bg-cyan-light" />
          אחרי המסירה (בלי שכירות)
        </span>
      </div>
    </div>
  );
}

function niceStep(raw: number) {
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

function fmtShort(v: number) {
  return `${Math.round(v).toLocaleString("he-IL")} ₪`;
}
