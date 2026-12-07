"use client";

import { ListPlus, Plus, Star, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { maybe, SUITABILITY_LABELS, type SuitabilityStatus } from "@/engine";
import type { ClientFinanceForm } from "@/lib/calculator/state";
import { analyseClient, type ClientUnit } from "@/lib/advisor/derive";
import { toggleInList, useAdvisor } from "@/lib/advisor/store";
import type { AdvisorClient, RankingWeights, Requirements } from "@/lib/advisor/types";
import { Button, Checkbox, Collapsible, Field, Note, NumInput, Panel, Select, StatusTag, TableScroll, td, TextArea, TextInput, th, V } from "../ui";
import { EmptyState, PageHeader, Tabs } from "./shell";

export function useClient() {
  const { id } = useParams<{ id: string }>();
  const client = useAdvisor((s) => s.clients.find((c) => c.id === id) ?? null);
  const project = useAdvisor((s) => (client?.projectId ? (s.projects.find((p) => p.id === client.projectId) ?? null) : null));
  const units = useAdvisor((s) => s.units);
  const analysis = useMemo(() => (client ? analyseClient(client, project, units) : null), [client, project, units]);
  return { client, project, analysis };
}

export function clientTabs(id: string) {
  return [
    { href: `/advisor/clients/${id}`, label: "ניתוח והתאמה" },
    { href: `/advisor/clients/${id}/selection`, label: "יום הבחירה" },
  ];
}

export function ClientNotFound() {
  return (
    <>
      <PageHeader title="הלקוח לא נמצא" crumbs={[{ href: "/advisor/clients", label: "לקוחות" }]} />
      <EmptyState>ייתכן שהלקוח נמחק, או שהנתונים נשמרו בדפדפן אחר.</EmptyState>
    </>
  );
}

const SUIT_TONE: Record<SuitabilityStatus, "positive" | "warning" | "negative" | "neutral"> = {
  suitable: "positive",
  stretch: "warning",
  not_suitable: "negative",
  insufficient_data: "neutral",
};

export function SuitTag({ s }: { s: SuitabilityStatus }) {
  return <StatusTag tone={SUIT_TONE[s]}>{SUITABILITY_LABELS[s]}</StatusTag>;
}

export function ClientList() {
  const clients = useAdvisor((s) => s.clients);
  const projects = useAdvisor((s) => s.projects);
  const addClient = useAdvisor((s) => s.addClient);
  const router = useRouter();
  return (
    <>
      <PageHeader
        title="לקוחות"
        intro="שם הלקוח הוא תווית בלבד. עד לאישור אבטחה אין להזין שמות, תעודות זהות או נתונים אמיתיים."
        actions={
          <Button onClick={() => router.push(`/advisor/clients/${addClient(projects[0]?.id ?? null)}`)}>
            <Plus aria-hidden className="size-5" />
            לקוח חדש
          </Button>
        }
      />
      {clients.length === 0 ? (
        <EmptyState>אין לקוחות.</EmptyState>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {clients.map((c) => (
            <li key={c.id} className="rounded-[18px] border border-line bg-surface p-5 shadow-soft">
              <h2 className="text-[19px] font-extrabold text-brand-deep">
                <a href={`/advisor/clients/${c.id}`} className="hover:underline">{c.label || "לקוח ללא שם"}</a>
              </h2>
              <p className="mt-1 text-[14px] text-ink-2">{projects.find((p) => p.id === c.projectId)?.name ?? "לא שויך לפרויקט"}</p>
              <p className="mt-2 text-[14px]">{c.favorites.length} מועדפים · {c.shortlist.length} ברשימה ליום הבחירה</p>
              <div className="mt-3 flex flex-wrap gap-3 text-[14px] font-semibold">
                <a href={`/advisor/clients/${c.id}/selection`} className="text-brand hover:underline">יום הבחירה</a>
                <a href={`/presentation/${c.id}`} target="_blank" rel="noopener" className="text-brand hover:underline">מצגת</a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const FIN: [keyof ClientFinanceForm, string, string][] = [
  ["availableEquity", "הון עצמי זמין", "₪"],
  ["acquisitionExpenses", "הוצאות רכישה", "₪"],
  ["financialReserve", "כרית ביטחון", "₪"],
  ["monthlyNetIncome", "הכנסה נטו", "₪"],
  ["existingObligations", "החזרים קיימים", "₪"],
  ["desiredPayment", "החזר רצוי", "₪"],
  ["maxPayment", "החזר מרבי", "₪"],
  ["ratePercent", "ריבית משוערת", "%"],
  ["years", "תקופה", "שנים"],
  ["financingRatioPercent", "שיעור מימון להמחשה", "%"],
];

const REQ_NUM: [keyof Requirements, string, string][] = [
  ["minRooms", "חדרים לפחות", "חד׳"],
  ["maxRooms", "חדרים לכל היותר", "חד׳"],
  ["maxPrice", "מחיר מרבי", "₪"],
  ["minFloor", "קומה מינימלית", ""],
  ["maxFloor", "קומה מרבית", ""],
  ["minMainArea", "שטח מינימלי", "מ״ר"],
];

const WEIGHTS: [keyof RankingWeights, string][] = [
  ["price", "מחיר נמוך"],
  ["payment", "החזר נמוך"],
  ["area", "שטח גדול"],
  ["floor", "קומה גבוהה"],
];

export function ClientAnalysisPage() {
  const { client: c, project, analysis } = useClient();
  const projects = useAdvisor((s) => s.projects);
  const update = useAdvisor((s) => s.updateClient);
  const remove = useAdvisor((s) => s.removeClient);
  const router = useRouter();
  const [showAll, setShowAll] = useState(false);
  const [expanded, setExpanded] = useState(false);
  if (!c || !analysis) return <ClientNotFound />;
  const patch = (x: Partial<AdvisorClient>) => update(c.id, x);
  const setFin = (k: keyof ClientFinanceForm, v: string) => patch({ finance: { ...c.finance, [k]: v } });
  const setReq = <K extends keyof Requirements>(k: K, v: Requirements[K]) => patch({ requirements: { ...c.requirements, [k]: v } });
  const prof = analysis.profile;
  const passing = analysis.rows.filter((r) => r.rank.passes);
  const fullList = showAll ? analysis.rows : passing;
  const PAGE = 8;
  const list = expanded ? fullList : fullList.slice(0, PAGE);
  const favorites = c.favorites.map((id) => analysis.byId.get(id)).filter((x): x is ClientUnit => !!x);

  return (
    <>
      <PageHeader
        title={c.label || "לקוח ללא שם"}
        crumbs={[{ href: "/advisor/clients", label: "לקוחות" }]}
        actions={
          <>
            <Button variant="secondary" href={`/presentation/${c.id}`}>פתיחת המצגת</Button>
            <Button
              variant="ghost"
              onClick={() => {
                if (window.confirm("למחוק את הלקוח?")) {
                  remove(c.id);
                  router.push("/advisor/clients");
                }
              }}
            >
              <Trash2 aria-hidden className="size-5" />
              מחיקה
            </Button>
          </>
        }
      />
      <Tabs items={clientTabs(c.id)} />

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Panel title="פרטים ומסגרת פיננסית">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Field label="תווית הלקוח" className="col-span-2 md:col-span-1">
              {({ id }) => <TextInput id={id} value={c.label} onChange={(v) => patch({ label: v })} placeholder="למשל: משפחה א׳" />}
            </Field>
            <Field label="פרויקט" className="col-span-2">
              {({ id }) => (
                <Select
                  id={id}
                  value={c.projectId ?? ""}
                  onChange={(v) => patch({ projectId: v || null })}
                  options={[{ value: "", label: "ללא פרויקט" }, ...projects.map((p) => ({ value: p.id, label: p.name || "פרויקט ללא שם" }))]}
                />
              )}
            </Field>
            {FIN.map(([k, label, unit]) => (
              <Field key={k} label={label}>
                {({ id }) => <NumInput id={id} unit={unit} value={c.finance[k]} onChange={(v) => setFin(k, v)} />}
              </Field>
            ))}
          </div>
          <dl className="mt-5 grid grid-cols-1 gap-3 rounded-[18px] bg-brand p-4 text-white sm:grid-cols-3">
            {[
              ["מחיר דירה מרבי משוער", prof.maxAffordablePrice],
              ["הון עצמי זמין לרכישה", prof.availableEquityForPurchase],
              ["משכנתה מרבית לפי ההחזר", prof.maxAffordableMortgage],
            ].map(([label, v]) => (
              <div key={label as string}>
                <dt className="text-[13px] text-white/80">{label as string}</dt>
                <dd className="text-[22px] font-black"><V v={v as never} /></dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-[13px] text-ink-2">{prof.financingVerificationMessage} שיעור המימון והריבית הם הנחות להמחשה.</p>
        </Panel>

        <Panel title="דרישות ומשקלות">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {REQ_NUM.map(([k, label, unit]) => (
              <Field key={k} label={label}>
                {({ id }) => <NumInput id={id} unit={unit || undefined} value={c.requirements[k] as string} onChange={(v) => setReq(k, v)} />}
              </Field>
            ))}
            <Field label="בניינים להחרגה" hint="מופרדים בפסיק" className="col-span-2">
              {({ id, describedBy }) => <TextInput id={id} describedBy={describedBy} value={c.requirements.excludedBuildings} onChange={(v) => setReq("excludedBuildings", v)} />}
            </Field>
            <div className="col-span-2 md:col-span-1">
              <Checkbox checked={c.requirements.needsParking} onChange={(v) => setReq("needsParking", v)}>חובה חניה</Checkbox>
            </div>
          </div>
          <h4 className="mb-2 mt-5 text-[16px] font-extrabold text-brand-deep">חשיבות בדירוג (0 עד 5)</h4>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {WEIGHTS.map(([k, label]) => (
              <Field key={k} label={label}>
                {({ id }) => (
                  <Select
                    id={id}
                    value={String(c.weights[k])}
                    onChange={(v) => patch({ weights: { ...c.weights, [k]: Number(v) } })}
                    options={[0, 1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) }))}
                  />
                )}
              </Field>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-ink-2">דרישות חובה מסננות. הציון (0–100) משווה רק בין הדירות שעברו את הסינון. נתון חסר לא נחשב כאפס, ומוריד את הכיסוי.</p>
        </Panel>
      </div>

      <section aria-labelledby="ranked-title" className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="ranked-title" className="text-[24px] font-black text-brand-deep">הדירות לפי התאמה</h2>
          <Checkbox checked={showAll} onChange={setShowAll}>הצגת גם דירות שלא עברו את הדרישות</Checkbox>
        </div>
        <p className="mt-1 text-[14px] text-ink-2">
          {project ? `${passing.length} מתוך ${analysis.rows.length} דירות עוברות את הדרישות.` : "יש לשייך את הלקוח לפרויקט."}
        </p>
        {project && list.length === 0 && <div className="mt-3"><EmptyState>אין דירות להצגה.</EmptyState></div>}
        <ol className="mt-4 flex flex-col gap-3" data-testid="ranked-list">
          {list.map((r, i) => {
            const fav = c.favorites.includes(r.unit.id);
            const listed = c.shortlist.includes(r.unit.id);
            const taken = project?.takenUnitIds.includes(r.unit.id);
            return (
              <li key={r.unit.id} className={`rounded-[18px] border bg-surface p-4 shadow-soft ${r.rank.passes ? "border-line" : "border-dashed border-line opacity-80"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-baseline gap-3">
                    {r.rank.passes && <span className="text-[22px] font-black text-turquoise-ink">{i + 1}</span>}
                    <div>
                      <h3 className="text-[17px] font-extrabold text-brand-deep">{r.title}</h3>
                      <p className="text-[13px] text-ink-2">
                        {r.unit.rooms || "—"} חד׳ · קומה {r.unit.floor || "—"} · <V v={maybe(r.unit.mainArea)} kind="sqm" />
                        {taken && <span className="font-semibold text-negative"> · נבחרה כבר</span>}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <SuitTag s={r.suitability.status} />
                    {r.rank.score !== null && (
                      <span className="rounded-full bg-cyan-light px-2.5 py-1 text-[13px] font-bold text-brand-deep">
                        ציון {r.rank.score}
                        {r.rank.coverage < 1 && <span className="font-medium"> · כיסוי {Math.round(r.rank.coverage * 100)}%</span>}
                      </span>
                    )}
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[14px] sm:grid-cols-4">
                  <div><dt className="text-[12.5px] text-ink-2">מחיר</dt><dd className="font-bold"><V v={r.effective.amount} /></dd></div>
                  <div><dt className="text-[12.5px] text-ink-2">משכנתה</dt><dd className="font-bold"><V v={r.funding.requiredMortgage} /></dd></div>
                  <div><dt className="text-[12.5px] text-ink-2">החזר חודשי</dt><dd className="font-bold"><V v={r.funding.monthlyPayment} /></dd></div>
                  <div><dt className="text-[12.5px] text-ink-2">שיעור מימון</dt><dd className="font-bold"><V v={r.funding.loanToPrice} kind="ratio" /></dd></div>
                </dl>
                <p className="mt-2 text-[13px] text-ink-2">{r.rank.passes ? r.suitability.reasons.join(" ") : `לא עברה: ${r.rank.failed.join(", ")}`}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={fav}
                    onClick={() => patch({ favorites: toggleInList(c.favorites, r.unit.id) })}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border px-3 text-[14px] font-semibold ${fav ? "border-warning bg-warning-bg" : "border-line hover:bg-cyan-light"}`}
                  >
                    <Star aria-hidden className={`size-4 ${fav ? "fill-warning text-warning" : ""}`} />
                    {fav ? "במועדפים" : "למועדפים"}
                    <span className="sr-only"> {r.title}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={listed}
                    onClick={() => patch({ shortlist: toggleInList(c.shortlist, r.unit.id) })}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border px-3 text-[14px] font-semibold ${listed ? "border-brand bg-cyan-light" : "border-line hover:bg-cyan-light"}`}
                  >
                    <ListPlus aria-hidden className="size-4" />
                    {listed ? "ברשימה ליום הבחירה" : "לרשימה ליום הבחירה"}
                    <span className="sr-only"> {r.title}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
        {fullList.length > PAGE && (
          <Button variant="secondary" className="mt-4 w-full sm:w-auto" onClick={() => setExpanded(!expanded)}>
            {expanded ? `הצגת ${PAGE} הראשונות בלבד` : `הצגת כל ${fullList.length} הדירות`}
          </Button>
        )}
      </section>

      <section aria-labelledby="compare-title" className="mt-10">
        <h2 id="compare-title" className="text-[24px] font-black text-brand-deep">השוואת מועדפים</h2>
        {favorites.length === 0 ? (
          <div className="mt-3"><EmptyState>סמנו דירות כמועדפות כדי להשוות ביניהן.</EmptyState></div>
        ) : (
          <div className="mt-3">
            <TableScroll label="השוואת דירות מועדפות">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th scope="col" className={th}><span className="sr-only">נתון</span></th>
                    {favorites.map((f) => <th key={f.unit.id} scope="col" className={`${th} whitespace-normal`}>{f.title}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      ["חדרים", (f: ClientUnit) => f.unit.rooms || "—"],
                      ["קומה", (f: ClientUnit) => f.unit.floor || "—"],
                      ["שטח עיקרי", (f: ClientUnit) => <V v={maybe(f.unit.mainArea)} kind="sqm" />],
                      ["כיווני אוויר", (f: ClientUnit) => f.unit.direction || "—"],
                      ["מחיר", (f: ClientUnit) => <V v={f.effective.amount} />],
                      ["משכנתה", (f: ClientUnit) => <V v={f.funding.requiredMortgage} />],
                      ["החזר חודשי", (f: ClientUnit) => <V v={f.funding.monthlyPayment} />],
                      ["התאמה", (f: ClientUnit) => <SuitTag s={f.suitability.status} />],
                    ] as [string, (f: ClientUnit) => React.ReactNode][]
                  ).map(([label, get]) => (
                    <tr key={label}>
                      <th scope="row" className={`${td} text-start font-semibold text-ink-2`}>{label}</th>
                      {favorites.map((f) => <td key={f.unit.id} className={td}>{get(f)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
            {favorites.length > 3 && <p className="mt-2 text-[13px] text-ink-2">בטלפון נוח להשוות עד 3 דירות. אפשר לגלול את הטבלה הצידה.</p>}
          </div>
        )}
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Panel title="הערות פנימיות">
          <Field label="הערות ליועץ בלבד" hint="לא מוצגות במצגת ובשום מסך ללקוח.">
            {({ id, describedBy }) => <TextArea id={id} describedBy={describedBy} value={c.internalNotes} onChange={(v) => patch({ internalNotes: v })} maxLength={4000} />}
          </Field>
        </Panel>
        <Panel title="סיכום ללקוח">
          <Field label="סיכום שמוצג במצגת" hint="נראה ללקוח בשקף הסיכום.">
            {({ id, describedBy }) => <TextArea id={id} describedBy={describedBy} value={c.clientNotes} onChange={(v) => patch({ clientNotes: v })} maxLength={4000} />}
          </Field>
        </Panel>
      </div>
      <Collapsible className="mt-6" title="מה המשמעות של סטטוס ההתאמה?">
        <ul className="list-disc space-y-1 ps-5 text-[15px]">
          <li><strong>מתאימה</strong>: ההחזר בתוך הרצוי, וההון העצמי מכסה הוצאות, כרית ביטחון ושיעור המימון שהונח.</li>
          <li><strong>מתאימה במאמץ</strong>: ההחזר מעל הרצוי אבל בתוך המרבי.</li>
          <li><strong>לא מתאימה כרגע</strong>: החזר מעל המרבי, פער מימון או חוסר בהון עצמי.</li>
          <li><strong>חסרים נתונים</strong>: אין מחיר, החזר או החזר מרבי לחישוב.</li>
        </ul>
        <Note tone="info" className="mt-3">זו הערכה לפי הנחות. {prof.financingVerificationMessage}</Note>
      </Collapsible>
    </>
  );
}
