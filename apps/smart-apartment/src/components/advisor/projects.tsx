"use client";

import { ExternalLink, Maximize2, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { HOUSING_PROGRAMS, type HousingProgramId } from "@/engine";
import { useAdvisor } from "@/lib/advisor/store";
import type { AdvisorProject } from "@/lib/advisor/types";
import { safeHttpsUrl } from "@/lib/advisor/url";
import { Button, Field, Note, NumInput, Panel, Select, TextInput } from "../ui";
import { EmptyState, PageHeader, Tabs } from "./shell";

export function useProject(): AdvisorProject | null {
  const { id } = useParams<{ id: string }>();
  return useAdvisor((s) => s.projects.find((p) => p.id === id) ?? null);
}

export function projectTabs(id: string) {
  return [
    { href: `/advisor/projects/${id}`, label: "פרטי הפרויקט" },
    { href: `/advisor/projects/${id}/inventory`, label: "מאגר דירות" },
    { href: `/advisor/projects/${id}/import`, label: "ייבוא טופס ג׳4" },
    { href: `/advisor/projects/${id}/site`, label: "אתר היזם" },
  ];
}

export function ProjectNotFound() {
  return (
    <>
      <PageHeader title="הפרויקט לא נמצא" crumbs={[{ href: "/advisor/projects", label: "פרויקטים" }]} />
      <EmptyState>ייתכן שהפרויקט נמחק, או שהנתונים נשמרו בדפדפן אחר.</EmptyState>
    </>
  );
}

export function Dashboard() {
  const { projects, units, clients, loadExample, clearAll } = useAdvisor();
  const stats = [
    { label: "פרויקטים", value: projects.length, href: "/advisor/projects" },
    { label: "דירות במאגר", value: units.length, href: "/advisor/projects" },
    { label: "לקוחות", value: clients.length, href: "/advisor/clients" },
  ];
  return (
    <>
      <PageHeader
        title="לוח בקרה"
        intro="פרויקטים, מאגר דירות, לקוחות, יום הבחירה ומצגת ללקוח. כל החישובים מגיעים מאותו מנוע של המחשבון הציבורי."
        actions={
          <>
            <Button variant="secondary" onClick={loadExample}>טעינת נתוני דוגמה</Button>
            <Button
              variant="ghost"
              onClick={() => {
                if (window.confirm("למחוק את כל הפרויקטים, הדירות והלקוחות מהדפדפן הזה?")) clearAll();
              }}
            >
              ניקוי הכל
            </Button>
          </>
        }
      />
      <ul className="grid gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <li key={s.label}>
            <a href={s.href} className="block rounded-[18px] border border-line bg-surface p-5 shadow-soft hover:border-brand">
              <span className="block text-[14px] font-semibold text-ink-2">{s.label}</span>
              <span className="text-[36px] font-black text-brand-deep">{s.value}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="לקוחות">
          {clients.length === 0 ? (
            <EmptyState>אין לקוחות עדיין.</EmptyState>
          ) : (
            <ul className="flex flex-col gap-2">
              {clients.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-line p-3">
                  <a href={`/advisor/clients/${c.id}`} className="font-bold text-brand hover:underline">{c.label || "לקוח ללא שם"}</a>
                  <span className="flex gap-3 text-[14px]">
                    <a href={`/advisor/clients/${c.id}/selection`} className="font-semibold text-brand hover:underline">יום הבחירה</a>
                    <a href={`/presentation/${c.id}`} target="_blank" rel="noopener" className="font-semibold text-brand hover:underline">מצגת</a>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="איך עובדים">
          <ol className="list-decimal space-y-2 ps-5 text-[15px]">
            <li>פותחים פרויקט ומזינים מחירי מ״ר (ללא מע״מ), מע״מ, הנחה ותקרה.</li>
            <li>מייבאים את טופס ג׳4 (PDF או הדבקה מאקסל), בודקים כל שורה ומאשרים.</li>
            <li>פותחים לקוח, ממלאים מסגרת פיננסית ודרישות, ומקבלים דירוג והתאמה.</li>
            <li>בונים רשימה ליום הבחירה, לוח תשלומים ורשימת מסמכים.</li>
            <li>מציגים ללקוח במצגת, בלי ההערות הפנימיות.</li>
          </ol>
        </Panel>
      </div>
    </>
  );
}

export function ProjectList() {
  const projects = useAdvisor((s) => s.projects);
  const units = useAdvisor((s) => s.units);
  const addProject = useAdvisor((s) => s.addProject);
  const router = useRouter();
  return (
    <>
      <PageHeader
        title="פרויקטים ומלאי"
        actions={
          <Button onClick={() => router.push(`/advisor/projects/${addProject()}`)}>
            <Plus aria-hidden className="size-5" />
            פרויקט חדש
          </Button>
        }
      />
      {projects.length === 0 ? (
        <EmptyState>אין פרויקטים. פתחו פרויקט חדש או טענו נתוני דוגמה מלוח הבקרה.</EmptyState>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => {
            const count = units.filter((u) => u.projectId === p.id).length;
            return (
              <li key={p.id} className="rounded-[18px] border border-line bg-surface p-5 shadow-soft">
                <h2 className="text-[19px] font-extrabold text-brand-deep">
                  <a href={`/advisor/projects/${p.id}`} className="hover:underline">{p.name || "פרויקט ללא שם"}</a>
                </h2>
                <p className="mt-1 text-[14px] text-ink-2">{[p.city, p.developer, HOUSING_PROGRAMS.find((x) => x.id === p.program)?.label].filter(Boolean).join(" · ")}</p>
                <p className="mt-3 text-[15px]">
                  <span className="font-bold">{count}</span> דירות במאגר
                  {p.declaredUnits && <span className="text-ink-2"> (מוצהר: {p.declaredUnits})</span>}
                </p>
                <div className="mt-3 flex flex-wrap gap-3 text-[14px] font-semibold">
                  <a href={`/advisor/projects/${p.id}/inventory`} className="text-brand hover:underline">מאגר דירות</a>
                  <a href={`/advisor/projects/${p.id}/import`} className="text-brand hover:underline">ייבוא ג׳4</a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export function ProjectDetails() {
  const p = useProject();
  const update = useAdvisor((s) => s.updateProject);
  const remove = useAdvisor((s) => s.removeProject);
  const router = useRouter();
  if (!p) return <ProjectNotFound />;
  const set = <K extends keyof AdvisorProject>(k: K, v: AdvisorProject[K]) => update(p.id, { [k]: v } as Partial<AdvisorProject>);
  const text = (k: keyof AdvisorProject, label: string, hint?: string) => (
    <Field label={label} hint={hint}>
      {({ id, describedBy }) => <TextInput id={id} describedBy={describedBy} value={String(p[k] ?? "")} onChange={(v) => set(k, v as never)} />}
    </Field>
  );
  const num = (k: keyof AdvisorProject, label: string, unit: string, hint?: string) => (
    <Field label={label} hint={hint}>
      {({ id, describedBy }) => <NumInput id={id} describedBy={describedBy} unit={unit} value={String(p[k] ?? "")} onChange={(v) => set(k, v as never)} />}
    </Field>
  );
  return (
    <>
      <PageHeader
        title={p.name || "פרויקט ללא שם"}
        crumbs={[{ href: "/advisor/projects", label: "פרויקטים" }]}
        actions={
          <Button
            variant="ghost"
            onClick={() => {
              if (window.confirm("למחוק את הפרויקט ואת כל הדירות שלו?")) {
                remove(p.id);
                router.push("/advisor/projects");
              }
            }}
          >
            <Trash2 aria-hidden className="size-5" />
            מחיקת הפרויקט
          </Button>
        }
      />
      <Tabs items={projectTabs(p.id)} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="פרטים">
          <div className="grid gap-4 sm:grid-cols-2">
            {text("name", "שם הפרויקט")}
            {text("city", "עיר")}
            {text("developer", "יזם")}
            <Field label="תוכנית">
              {({ id }) => (
                <Select id={id} value={p.program} onChange={(v) => set("program", v as HousingProgramId)} options={HOUSING_PROGRAMS.map((x) => ({ value: x.id, label: x.label }))} />
              )}
            </Field>
            {text("lotteryNumber", "מספר הגרלה")}
            {text("tenderNumber", "מספר מכרז")}
            {num("declaredUnits", "מספר דירות מוצהר", "דירות", "לבדיקת התאמה אחרי הייבוא")}
            {text("developerUrl", "אתר היזם", "כתובת https בלבד")}
          </div>
        </Panel>
        <Panel title="תמחור">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="שיטת מחיר" className="sm:col-span-2">
              {({ id }) => (
                <Select
                  id={id}
                  value={p.pricingMethod}
                  onChange={(v) => set("pricingMethod", v)}
                  options={[
                    { value: "price_target_3_reference", label: "מחיר מטרה 3.0 (כלל ייחוס) + מחיר רשמי" },
                    { value: "official_only", label: "מחיר רשמי בלבד" },
                  ]}
                />
              )}
            </Field>
            {num("basePriceNet", "מחיר בסיס למ״ר", "₪", "ללא מע״מ")}
            {num("updatedPriceNet", "מחיר עדכני למ״ר", "₪", "ללא מע״מ")}
            {num("vatPercent", "מע״מ", "%", "יש לאמת מול המכרז")}
            {num("discountPercent", "אחוז הנחה", "%")}
            {num("discountCap", "תקרת הנחה", "₪", "כולל מע״מ")}
          </div>
          <Note tone="info" className="mt-4">
            מחיר שאושר על ידי היועץ קודם למחיר הרשמי, והמחיר הרשמי קודם למחיר המחושב. מחיר רשמי לא עובר הנחה נוספת.
          </Note>
        </Panel>
      </div>
    </>
  );
}

export function DeveloperSite() {
  const p = useProject();
  const update = useAdvisor((s) => s.updateProject);
  const [draft, setDraft] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const frameBox = useRef<HTMLDivElement>(null);
  if (!p) return <ProjectNotFound />;
  const value = draft ?? p.developerUrl;
  const url = safeHttpsUrl(p.developerUrl);
  const draftValid = value.trim() === "" || safeHttpsUrl(value) !== null;
  return (
    <>
      <PageHeader title={p.name || "פרויקט ללא שם"} crumbs={[{ href: "/advisor/projects", label: "פרויקטים" }]} />
      <Tabs items={projectTabs(p.id)} />
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draftValid) return;
          update(p.id, { developerUrl: value.trim() ? safeHttpsUrl(value)! : "" });
          setDraft(null);
        }}
      >
        <Field label="כתובת אתר היזם" className="min-w-[240px] flex-1" error={draftValid ? null : "יש להזין כתובת https תקינה."}>
          {({ id, describedBy }) => <TextInput id={id} describedBy={describedBy} type="url" value={value} onChange={setDraft} placeholder="https://" invalid={!draftValid} />}
        </Field>
        <Button type="submit" variant="secondary">
          <Save aria-hidden className="size-5" />
          שמירה
        </Button>
        {url && (
          <>
            <Button variant="secondary" onClick={() => setReloadKey((k) => k + 1)} ariaLabel="רענון האתר">
              <RefreshCw aria-hidden className="size-5" />
            </Button>
            <Button variant="secondary" onClick={() => void frameBox.current?.requestFullscreen?.()} ariaLabel="מסך מלא">
              <Maximize2 aria-hidden className="size-5" />
            </Button>
            <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-brand px-4 font-semibold text-white hover:bg-brand-deep">
              <ExternalLink aria-hidden className="size-5" />
              פתיחה בלשונית חדשה
            </a>
          </>
        )}
      </form>
      <Note tone="info" className="mt-4">
        חלק מאתרי היזמים חוסמים הצגה בתוך אתר אחר. אם האתר לא מוצג כאן, פתחו אותו בלשונית חדשה. לא מועברים לאתר פרטי לקוח.
      </Note>
      {url ? (
        <div ref={frameBox} className="mt-4 h-[70vh] overflow-hidden rounded-[18px] border border-line bg-surface shadow-soft">
          <iframe
            key={reloadKey}
            src={url}
            title={`אתר היזם: ${p.name || url}`}
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            referrerPolicy="no-referrer"
            allow="fullscreen"
            className="size-full"
          />
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState>לא הוגדרה כתובת לאתר היזם.</EmptyState>
        </div>
      )}
    </>
  );
}
