"use client";

import { CheckCircle2, ChevronLeft, ChevronRight, Circle, Maximize2 } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ADVISOR } from "@/lib/brand";
import { buildPresentationModel, type PresentationModel, type PresentationUnit } from "@/lib/advisor/presentation";
import { useAdvisor } from "@/lib/advisor/store";
import { GeometricBand } from "../ui";
import { ExportButtons } from "./ExportButtons";
import { PrintDeck } from "./printDeck";
import { presentationChannel } from "./selection";
import { useAdvisorHydrated } from "./shell";

const SUIT_CLS: Record<PresentationUnit["suitabilityStatus"], string> = {
  suitable: "bg-positive-bg text-positive",
  stretch: "bg-warning-bg text-warning",
  not_suitable: "bg-negative-bg text-negative",
  insufficient_data: "bg-page text-ink-2",
};

function UnitCards({ units, numbered }: { units: PresentationUnit[]; numbered?: boolean }) {
  if (units.length === 0) return <p className="text-[18px] text-ink-2">אין דירות להצגה.</p>;
  return (
    <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {units.map((u, i) => (
        <li key={u.id} className={`rounded-[20px] border bg-surface p-4 shadow-soft md:p-5 ${u.taken ? "border-line opacity-60" : "border-line"}`}>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-[19px] font-black text-brand-deep md:text-[22px]">
              {numbered && <span className="me-2 text-turquoise-ink">{i + 1}</span>}
              {u.title}
            </h3>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[13px] font-bold ${SUIT_CLS[u.suitabilityStatus]}`}>{u.taken ? "נבחרה" : u.suitability}</span>
          </div>
          <p className="mt-1 text-[15px] text-ink-2">{u.rooms} חדרים · קומה {u.floor} · {u.area} · {u.direction}</p>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-[15px]">
            <div><dt className="text-[13px] text-ink-2">מחיר</dt><dd className="text-[20px] font-black">{u.price}</dd></div>
            <div><dt className="text-[13px] text-ink-2">החזר חודשי</dt><dd className="text-[20px] font-black">{u.payment}</dd></div>
            <div><dt className="text-[13px] text-ink-2">משכנתה</dt><dd className="font-bold">{u.mortgage}</dd></div>
            <div><dt className="text-[13px] text-ink-2">שיעור מימון</dt><dd className="font-bold">{u.financingRatio}</dd></div>
          </dl>
        </li>
      ))}
    </ol>
  );
}

function Slide({ m, k }: { m: PresentationModel; k: string }): ReactNode {
  switch (k) {
    case "summary":
      return (
        <dl className="grid gap-4 sm:grid-cols-2">
          {m.summary.map((s) => (
            <div key={s.label} className="rounded-[20px] bg-brand p-5 text-white md:p-6">
              <dt className="text-[16px] text-cyan-light">{s.label}</dt>
              <dd className="mt-1 text-[32px] font-black md:text-[44px]">{s.value}</dd>
            </div>
          ))}
        </dl>
      );
    case "ranked":
      return <UnitCards units={m.ranked} numbered />;
    case "compare":
      return <UnitCards units={m.favorites} />;
    case "shortlist":
      return (
        <>
          <div className="mb-4 rounded-[20px] bg-cyan-light p-4 text-[18px]">
            <span className="font-bold">הבחירה הבאה: </span>
            {m.nextChoice ?? "אין דירה פנויה ברשימה"} · <span className="font-semibold">{m.selectionRisk}</span>
          </div>
          <UnitCards units={m.shortlist} numbered />
        </>
      );
    case "schedule":
      return m.schedule.length === 0 ? (
        <p className="text-[18px] text-ink-2">טרם הוגדר לוח תשלומים.</p>
      ) : (
        <>
          {m.scheduleFor && <p className="mb-3 text-[18px] font-bold text-brand-deep">{m.scheduleFor}</p>}
          <ol className="grid gap-3 md:grid-cols-2">
            {m.schedule.map((r, i) => (
              <li key={i} className="rounded-[20px] border border-line bg-surface p-4">
                <p className="text-[17px] font-black text-brand-deep">{r.label} · {r.percent}</p>
                {r.date && <p className="text-[14px] text-ink-2">{r.date}</p>}
                <p className="mt-1 text-[24px] font-black">{r.amount}</p>
                <p className="text-[14px] text-ink-2">מהון עצמי {r.fromEquity} · ממשכנתה {r.fromMortgage}</p>
              </li>
            ))}
          </ol>
          {m.scheduleNote && <p className="mt-3 text-[15px] text-warning">{m.scheduleNote}</p>}
          <p className="mt-2 text-[14px] text-ink-2">לא כולל הצמדה למדד תשומות הבנייה. האחוזים והמועדים נקבעים בחוזה.</p>
        </>
      );
    case "documents":
      return (
        <ul className="grid gap-2 sm:grid-cols-2">
          {m.documents.map((d) => (
            <li key={d.label} className="flex items-center gap-3 rounded-[18px] border border-line bg-surface p-4 text-[18px]">
              {d.ready ? <CheckCircle2 aria-hidden className="size-6 text-positive" /> : <Circle aria-hidden className="size-6 text-ink-2" />}
              <span>{d.label}</span>
              <span className="sr-only">{d.ready ? "מוכן" : "לא מוכן"}</span>
            </li>
          ))}
        </ul>
      );
    case "notes":
      return (
        <div className="rounded-[20px] border border-line bg-surface p-5 md:p-8">
          <p className="whitespace-pre-line break-words text-[20px] leading-relaxed md:text-[24px]">{m.clientNotes || "—"}</p>
          <p className="mt-6 text-[16px] font-bold text-brand-deep">{ADVISOR.name} · {ADVISOR.title}</p>
        </div>
      );
    default:
      return null;
  }
}

export function Presentation() {
  const hydrated = useAdvisorHydrated();
  const { id } = useParams<{ id: string }>();
  const client = useAdvisor((s) => s.clients.find((c) => c.id === id) ?? null);
  const project = useAdvisor((s) => (client?.projectId ? (s.projects.find((p) => p.id === client.projectId) ?? null) : null));
  const units = useAdvisor((s) => s.units);
  const model = useMemo(() => (client ? buildPresentationModel(client, project, units) : null), [client, project, units]);
  const [index, setIndex] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const count = model?.slides.length ?? 0;
  const go = (n: number) => setIndex(Math.max(0, Math.min(count - 1, n)));

  // Live updates: re-read the advisor's data when another tab saves it; follow slide changes from the advisor screen.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "makesense-advisor-v1") void useAdvisor.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    const ch = presentationChannel(id);
    if (ch) ch.onmessage = (e: MessageEvent<{ type: string; slide: number }>) => e.data?.type === "goto" && setIndex(e.data.slide);
    return () => {
      window.removeEventListener("storage", onStorage);
      ch?.close();
    };
  }, [id]);

  // Opened from the advisor screen with ?print=1: show the print dialog once the data is loaded.
  useEffect(() => {
    if (!hydrated || !model) return;
    if (new URLSearchParams(window.location.search).get("print") === "1") {
      const t = window.setTimeout(() => window.print(), 600);
      return () => window.clearTimeout(t);
    }
  }, [hydrated, model]);

  // Phones and tablets: swipe between slides (RTL: swiping right brings the next slide).
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t0 = e.touches[0];
    touch.current = t0 ? { x: t0.clientX, y: t0.clientY } : null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const s0 = touch.current;
    const t1 = e.changedTouches[0];
    touch.current = null;
    if (!s0 || !t1) return;
    const dx = t1.clientX - s0.x;
    const dy = t1.clientY - s0.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    setIndex((i) => Math.max(0, Math.min(count - 1, i + (dx > 0 ? 1 : -1))));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (/^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(t.tagName) || t.isContentEditable)) return;
      if (e.key === "ArrowLeft" || e.key === "PageDown") setIndex((i) => Math.min(count - 1, i + 1));
      else if (e.key === "ArrowRight" || e.key === "PageUp") setIndex((i) => Math.max(0, i - 1));
      else if (e.key === "f" || e.key === "F") void box.current?.requestFullscreen?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count]);

  if (!hydrated) return <p role="status" className="p-8 text-center text-ink-2">טוען…</p>;
  if (!model) return <main className="p-8 text-center text-[18px]">המצגת לא נמצאה בדפדפן הזה.</main>;
  const current = model.slides[Math.min(index, count - 1)];

  return (
    <>
      <div ref={box} className="flex min-h-[100dvh] flex-col bg-page print:hidden" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <header className="bg-brand-deep text-white">
          <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-mark-white.png" alt="MAKE SENSE" className="h-7 w-auto md:h-9" />
            <p className="truncate text-[14px] text-white/85 md:text-[16px]">{[model.clientLabel, model.projectName].filter(Boolean).join(" · ")}</p>
          </div>
          <GeometricBand className="!h-3 md:!h-4" />
        </header>
        <main className="mx-auto w-full max-w-[1300px] flex-1 px-4 py-6 md:px-8 md:py-10">
          {current ? (
            <section aria-labelledby="slide-title" aria-live="polite">
              <div className="flex items-center gap-2">
                <span className="tabular rounded-full bg-sun-bg px-2.5 py-0.5 text-[14px] font-bold text-sun-ink">{index + 1} / {count}</span>
                <div aria-hidden className="flex flex-1 gap-1">
                  {model.slides.map((s, i) => (
                    <span key={s.key} className={`h-1 flex-1 rounded-full ${i <= index ? "bg-brand" : "bg-line"}`} />
                  ))}
                </div>
              </div>
              <h1 id="slide-title" className="mb-5 mt-3 text-[30px] font-black leading-tight text-ink md:mb-6 md:text-[48px]">{current.label}</h1>
              <Slide m={model} k={current.key} />
            </section>
          ) : (
            <p className="text-[18px]">כל השקפים הוסתרו.</p>
          )}
          <p className="mt-8 text-[14px] text-ink-2">{model.verification} החישובים מבוססים על הנחות להמחשה.</p>
        </main>
        <nav aria-label="ניווט בין שקפים" className="no-print pb-safe sticky bottom-0 border-t border-line bg-surface/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1300px] items-center justify-between gap-2 px-2 py-1.5 md:px-8">
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="inline-flex min-h-11 items-center gap-1 rounded-[10px] px-3 font-semibold text-brand disabled:opacity-40">
              <ChevronRight aria-hidden className="size-5" />
              הקודם
            </button>
            <ol className="hidden min-w-0 flex-wrap justify-center gap-1 xl:flex">
              {model.slides.map((s, i) => (
                <li key={s.key}>
                  <button type="button" onClick={() => go(i)} aria-current={i === index ? "step" : undefined} className={`min-h-9 rounded-full px-3 text-[13px] font-semibold ${i === index ? "bg-brand text-white" : "text-ink-2 hover:bg-cyan-light"}`}>
                    {s.label}
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex items-center gap-1">
              <ExportButtons model={model} pdf={() => window.print()} compact />
              <button type="button" onClick={() => void box.current?.requestFullscreen?.()} aria-label="מסך מלא" className="hidden min-h-11 items-center rounded-[10px] px-3 text-brand md:inline-flex">
                <Maximize2 aria-hidden className="size-5" />
              </button>
              <button type="button" onClick={() => go(index + 1)} disabled={index >= count - 1} className="inline-flex min-h-11 items-center gap-1 rounded-[10px] px-3 font-semibold text-brand disabled:opacity-40">
                הבא
                <ChevronLeft aria-hidden className="size-5" />
              </button>
            </div>
          </div>
        </nav>
      </div>
      <PrintDeck m={model} />
    </>
  );
}
