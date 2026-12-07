"use client";

import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, MonitorPlay, Plus, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { buildPaymentSchedule, maybe, SELECTION_RISK_LABELS, simulateSelection, type SelectionRisk } from "@/engine";
import { exampleSchedule, newId, toggleInList, useAdvisor } from "@/lib/advisor/store";
import { DOCUMENTS, PRESENTATION_SLIDES, type AdvisorClient, type Milestone } from "@/lib/advisor/types";
import { Button, Checkbox, Field, Note, NumInput, Panel, RecordCard, StatusTag, TableScroll, td, TextInput, th, V } from "../ui";
import { buildPresentationModel } from "@/lib/advisor/presentation";
import { ClientNotFound, clientTabs, SuitTag, useClient } from "./clients";
import { ExportButtons } from "./ExportButtons";
import { EmptyState, PageHeader, Tabs } from "./shell";

const RISK_TONE: Record<SelectionRisk, "positive" | "warning" | "negative" | "neutral"> = {
  comfortable: "positive",
  tight: "warning",
  insufficient: "negative",
  unknown: "neutral",
};

/** Same-device channel between the advisor screen and the presentation tab. Carries slide numbers only. */
export function presentationChannel(clientId: string) {
  return typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(`makesense-presentation-${clientId}`);
}

export function SelectionDay() {
  const { client: c, project, analysis } = useClient();
  const update = useAdvisor((s) => s.updateClient);
  const toggleTaken = useAdvisor((s) => s.toggleTaken);
  const allUnits = useAdvisor((s) => s.units);
  const [schedFor, setSchedFor] = useState<string | null>(null);
  const [slide, setSlide] = useState(0);
  const channel = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    if (!c) return;
    channel.current = presentationChannel(c.id);
    return () => channel.current?.close();
  }, [c?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const sim = useMemo(
    () => (c && project ? simulateSelection({ shortlist: c.shortlist, taken: project.takenUnitIds, position: maybe(c.position) ? Number(c.position) : null }) : null),
    [c, project],
  );
  if (!c || !analysis) return <ClientNotFound />;
  const patch = (x: Partial<AdvisorClient>) => update(c.id, x);
  const taken = new Set(project?.takenUnitIds ?? []);
  const move = (i: number, dir: -1 | 1) => {
    const list = [...c.shortlist];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j]!, list[i]!];
    patch({ shortlist: list });
  };
  const target = analysis.byId.get(schedFor ?? sim?.nextChoice ?? c.shortlist[0] ?? "") ?? null;
  const sched = target ? buildPaymentSchedule(target.effective.amount, target.funding.availableEquityForPurchase, c.schedule) : null;
  const setMs = (id: string, x: Partial<Milestone>) => patch({ schedule: c.schedule.map((m) => (m.id === id ? { ...m, ...x } : m)) });
  const visibleSlides = PRESENTATION_SLIDES.filter((s) => !(c.hiddenSlides ?? []).includes(s.key));
  const go = (n: number) => {
    const k = Math.max(0, Math.min(visibleSlides.length - 1, n));
    setSlide(k);
    channel.current?.postMessage({ type: "goto", slide: k });
  };

  return (
    <>
      <PageHeader title={c.label || "לקוח ללא שם"} crumbs={[{ href: "/advisor/clients", label: "לקוחות" }]} />
      <Tabs items={clientTabs(c.id)} />
      {!project && <Note tone="warning" className="mb-4">הלקוח לא שויך לפרויקט.</Note>}

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel title="רשימה ליום הבחירה">
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label="המיקום שלכם בבחירה" hint="מספר הסדר בהגרלה">
              {({ id, describedBy }) => <NumInput id={id} describedBy={describedBy} integer value={c.position} onChange={(v) => patch({ position: v })} />}
            </Field>
            {sim && (
              <div className="col-span-2 flex flex-col justify-center gap-1 rounded-[18px] bg-cyan-light/60 p-3" role="status" data-testid="selection-status">
                <span className="text-[13px] text-ink-2">הבחירה הבאה מהרשימה</span>
                <span className="text-[19px] font-black text-brand-deep">{sim.nextChoice ? (analysis.byId.get(sim.nextChoice)?.title ?? "—") : "אין דירה פנויה ברשימה"}</span>
                <span className="flex flex-wrap items-center gap-2 text-[13px]">
                  <StatusTag tone={RISK_TONE[sim.risk]}>{SELECTION_RISK_LABELS[sim.risk]}</StatusTag>
                  {sim.stillBeforeYou !== null && <span>עוד {sim.stillBeforeYou} בוחרים לפניכם · {sim.availableShortlist.length} פנויות ברשימה</span>}
                </span>
              </div>
            )}
          </div>
          {c.shortlist.length === 0 ? (
            <EmptyState>הוסיפו דירות לרשימה מעמוד הניתוח וההתאמה.</EmptyState>
          ) : (
            <ol className="flex flex-col gap-2" data-testid="shortlist">
              {c.shortlist.map((id, i) => {
                const r = analysis.byId.get(id);
                if (!r) return null;
                const isTaken = taken.has(id);
                return (
                  <li key={id} className={`flex flex-wrap items-center gap-3 rounded-[10px] border p-3 ${isTaken ? "border-line bg-page" : sim?.nextChoice === id ? "border-brand ring-1 ring-brand" : "border-line bg-surface"}`}>
                    <span className="w-6 text-center text-[18px] font-black text-turquoise-ink">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className={`font-bold ${isTaken ? "text-ink-2 line-through" : "text-brand-deep"}`}>{r.title}</p>
                      <p className="text-[13px] text-ink-2">
                        {r.unit.rooms || "—"} חד׳ · קומה {r.unit.floor || "—"} · <V v={r.effective.amount} /> · החזר <V v={r.funding.monthlyPayment} />
                      </p>
                    </div>
                    <SuitTag s={r.suitability.status} />
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" className="!min-h-10 !px-2" ariaLabel={`העלאה: ${r.title}`} onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp aria-hidden className="size-4" /></Button>
                      <Button variant="ghost" className="!min-h-10 !px-2" ariaLabel={`הורדה: ${r.title}`} onClick={() => move(i, 1)} disabled={i === c.shortlist.length - 1}><ArrowDown aria-hidden className="size-4" /></Button>
                      {project && (
                        <Button variant={isTaken ? "secondary" : "ghost"} className="!min-h-10 !px-3 text-[14px]" onClick={() => toggleTaken(project.id, id)} ariaLabel={`${isTaken ? "סימון כפנויה" : "סימון שנבחרה על ידי אחרים"}: ${r.title}`}>
                          {isTaken ? "נבחרה · ביטול" : "נבחרה"}
                        </Button>
                      )}
                      <Button variant="ghost" className="!min-h-10 !px-2" ariaLabel={`הסרה מהרשימה: ${r.title}`} onClick={() => patch({ shortlist: toggleInList(c.shortlist, id) })}><X aria-hidden className="size-4" /></Button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          <p className="mt-3 text-[13px] text-ink-2">
            הסימולציה לא מנחשת מה יבחרו אחרים. היא מניחה שבמקרה הגרוע כל מי שבוחר לפניכם ייקח דירה מהרשימה שלכם. סמנו &quot;נבחרה&quot; בזמן אמת ביום הבחירה.
          </p>
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title="מסמכים ליום הבחירה">
            <ul className="flex flex-col" data-testid="documents">
              {DOCUMENTS.map((d) => (
                <li key={d.key}>
                  <Checkbox checked={!!c.documents[d.key]} onChange={(v) => patch({ documents: { ...c.documents, [d.key]: v } })}>{d.label}</Checkbox>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[14px] font-semibold">{DOCUMENTS.filter((d) => c.documents[d.key]).length} מתוך {DOCUMENTS.length} מוכנים</p>
            <p className="mt-1 text-[13px] text-ink-2">רשימה כללית. יש לבדוק את המסמכים הנדרשים בתנאי ההגרלה ומול היזם.</p>
          </Panel>

          <Panel title="שליטה במצגת">
            <p className="mb-3 text-[14px] text-ink-2">פותחים את המצגת בלשונית או בחלון נפרד (למשל במסך שני). מעבר בין שקפים כאן מעביר גם שם.</p>
            <div className="flex flex-wrap items-center gap-2">
              <Button href={`/presentation/${c.id}`}>
                <MonitorPlay aria-hidden className="size-5" />
                פתיחת המצגת
              </Button>
              <Button variant="secondary" className="!px-3" ariaLabel="השקף הקודם" onClick={() => go(slide - 1)}><ChevronRight aria-hidden className="size-5" /></Button>
              <span className="min-w-28 text-center text-[14px] font-semibold" aria-live="polite">{visibleSlides[slide]?.label ?? "—"}</span>
              <Button variant="secondary" className="!px-3" ariaLabel="השקף הבא" onClick={() => go(slide + 1)}><ChevronLeft aria-hidden className="size-5" /></Button>
            </div>
            <fieldset className="mt-4">
              <legend className="text-[14px] font-bold text-brand-deep">שקפים שמוצגים ללקוח</legend>
              <div className="grid grid-cols-2 gap-x-3">
                {PRESENTATION_SLIDES.map((s) => (
                  <Checkbox
                    key={s.key}
                    checked={!(c.hiddenSlides ?? []).includes(s.key)}
                    onChange={() => patch({ hiddenSlides: toggleInList(c.hiddenSlides ?? [], s.key) as AdvisorClient["hiddenSlides"] })}
                  >
                    {s.label}
                  </Checkbox>
                ))}
              </div>
            </fieldset>
            <div className="mt-5 rounded-[16px] bg-cyan-light/50 p-4" data-testid="export-panel">
              <p className="text-[15px] font-extrabold text-ink">סיום פגישה: ייצוא המצגת ללקוח</p>
              <p className="mb-3 mt-0.5 text-[13px] text-ink-2">
                רק השקפים המסומנים, בלי ההערות הפנימיות. הקובץ נוצר בדפדפן ולא נשלח לשום מקום. PDF נשמר דרך חלון ההדפסה (&quot;שמירה כ-PDF&quot;).
              </p>
              <ExportButtons model={buildPresentationModel(c, project ?? null, allUnits)} pdf={`/presentation/${c.id}`} />
            </div>
          </Panel>
        </div>
      </div>

      <section aria-labelledby="schedule-title" className="mt-8">
        <h2 id="schedule-title" className="text-[24px] font-black text-brand-deep">לוח תשלומים בזמן הבנייה</h2>
        <p className="mt-1 text-[14px] text-ink-2">אחוזי התשלום והמועדים נקבעים בחוזה. ההון העצמי משמש קודם, ואחריו המשכנתה. לא כולל הצמדה למדד תשומות הבנייה.</p>
        <div className="mt-4 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Panel>
            <Field label="דירה לחישוב">
              {({ id }) => (
                <select
                  id={id}
                  value={target?.unit.id ?? ""}
                  onChange={(e) => setSchedFor(e.target.value || null)}
                  className="h-11 w-full rounded-[10px] border border-line bg-surface px-3 text-[16px]"
                >
                  {c.shortlist.length === 0 && <option value="">אין דירות ברשימה</option>}
                  {c.shortlist.map((id2) => (
                    <option key={id2} value={id2}>{analysis.byId.get(id2)?.title ?? id2}</option>
                  ))}
                </select>
              )}
            </Field>
            <ul className="mt-4 flex flex-col gap-3">
              {c.schedule.map((m) => (
                <li key={m.id} className="grid grid-cols-[1fr_90px_auto] items-end gap-2 sm:grid-cols-[1fr_90px_140px_auto]">
                  <Field label="שלב">
                    {({ id }) => <TextInput id={id} value={m.label} onChange={(v) => setMs(m.id, { label: v })} />}
                  </Field>
                  <Field label="אחוז">
                    {({ id }) => <NumInput id={id} unit="%" value={m.percent} onChange={(v) => setMs(m.id, { percent: v })} />}
                  </Field>
                  <Field label="מועד" className="hidden sm:flex">
                    {({ id }) => <TextInput id={id} type="month" value={m.date} onChange={(v) => setMs(m.id, { date: v })} />}
                  </Field>
                  <Button variant="ghost" className="!min-h-11 !px-2" ariaLabel={`מחיקת השלב ${m.label}`} onClick={() => patch({ schedule: c.schedule.filter((x) => x.id !== m.id) })}>
                    <Trash2 aria-hidden className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => patch({ schedule: [...c.schedule, { id: newId("m"), label: "", percent: "", date: "" }] })}>
                <Plus aria-hidden className="size-5" />
                הוספת שלב
              </Button>
              {c.schedule.length === 0 && <Button variant="ghost" onClick={() => patch({ schedule: exampleSchedule() })}>שלבים לדוגמה</Button>}
            </div>
          </Panel>
          <div>
            {sched && sched.issues.length > 0 && (
              <Note tone={sched.status === "complete" ? "info" : "warning"} className="mb-3">{sched.issues.map((i) => i.message).join(" ")}</Note>
            )}
            {sched && sched.rows.length > 0 ? (
              <>
              <ul aria-label="לוח התשלומים" className="flex flex-col gap-3 md:hidden">
                {sched.rows.map((r) => (
                  <RecordCard
                    key={r.id}
                    title={`${r.label || "—"}${r.percent ? ` · ${r.percent.toString()}%` : ""}`}
                    headline={<V v={r.amount} />}
                    fields={[
                      ["מהון עצמי", <V key="e" v={r.fromEquity} />],
                      ["ממשכנתה", <V key="m" v={r.fromMortgage} />],
                      ...(r.date ? [["מועד", r.date] as [string, string]] : []),
                    ]}
                  />
                ))}
              </ul>
              <div className="hidden md:block">
              <TableScroll label="טבלת לוח התשלומים">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      {["שלב", "אחוז", "סכום", "מהון עצמי", "ממשכנתה"].map((h) => <th key={h} scope="col" className={th}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {sched.rows.map((r) => (
                      <tr key={r.id}>
                        <th scope="row" className={`${td} whitespace-normal text-start font-semibold`}>{r.label || "—"}{r.date && <span className="block text-[12px] font-normal text-ink-2">{r.date}</span>}</th>
                        <td className={td}>{r.percent ? `${r.percent.toString()}%` : "—"}</td>
                        <td className={`${td} font-bold`}><V v={r.amount} /></td>
                        <td className={td}><V v={r.fromEquity} /></td>
                        <td className={td}><V v={r.fromMortgage} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableScroll>
              </div>
              </>
            ) : (
              <EmptyState>הוסיפו שלבי תשלום ובחרו דירה.</EmptyState>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
