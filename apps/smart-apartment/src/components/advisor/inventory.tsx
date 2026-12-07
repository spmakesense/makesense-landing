"use client";

import { CheckCircle2, FileUp, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { maybe, PRICE_SOURCE_LABELS, type Dec, type VatStatus } from "@/engine";
import { deriveUnit, type UnitDerived } from "@/lib/advisor/derive";
import { autoMapColumns, findHeaderRow, fixReversedHebrew, itemsToTable, mappedToUnits, mapRows, parsePasted, reconcile, type ExtractedTable } from "@/lib/advisor/g4";
import { extractPdfText } from "@/lib/advisor/pdfExtract";
import { blankUnit, useAdvisor } from "@/lib/advisor/store";
import { TEXT_FIELDS, UNIT_FIELD_LABELS, UNIT_FIELDS, type InventoryUnit, type UnitField } from "@/lib/advisor/types";
import { Button, Checkbox, Field, Note, NumInput, Panel, RecordCard, Select, StatusTag, TableScroll, td, TextInput, th, V } from "../ui";
import { ProjectNotFound, projectTabs, useProject } from "./projects";
import { EmptyState, PageHeader, Tabs } from "./shell";

const PROVENANCE: Record<InventoryUnit["provenance"]["kind"], string> = {
  manual: "הזנה ידנית",
  g4_pdf: "ג׳4 (PDF)",
  paste: "הדבקה",
  example: "נתוני דוגמה",
};

function provenanceText(u: InventoryUnit) {
  const pv = u.provenance;
  return [PROVENANCE[pv.kind], pv.fileName, pv.page && `עמ׳ ${pv.page}`, pv.row && `שורה ${pv.row}`].filter(Boolean).join(" · ");
}

function PriceCell({ d }: { d: UnitDerived }) {
  return (
    <span className="flex flex-col">
      <span className="font-bold"><V v={d.effective.amount} /></span>
      <span className="text-[12px] text-ink-2">{d.effective.kind ? PRICE_SOURCE_LABELS[d.effective.kind] : "אין מחיר"}</span>
    </span>
  );
}

function UnitEditor({ u, onDone }: { u: InventoryUnit; onDone: () => void }) {
  const update = useAdvisor((s) => s.updateUnit);
  const remove = useAdvisor((s) => s.removeUnits);
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
      {UNIT_FIELDS.map((f) => (
        <Field key={f} label={UNIT_FIELD_LABELS[f]}>
          {({ id }) =>
            TEXT_FIELDS.includes(f) ? (
              <TextInput id={id} value={u[f]} onChange={(v) => update(u.id, { [f]: v })} />
            ) : (
              <NumInput id={id} value={u[f]} onChange={(v) => update(u.id, { [f]: v })} unit={f === "officialPrice" ? "₪" : undefined} />
            )
          }
        </Field>
      ))}
      <Field label="מע״מ במחיר הרשמי">
        {({ id }) => (
          <Select<VatStatus>
            id={id}
            value={u.officialPriceVat}
            onChange={(v) => update(u.id, { officialPriceVat: v })}
            options={[
              { value: "includes", label: "כולל מע״מ" },
              { value: "excludes", label: "ללא מע״מ" },
              { value: "unknown", label: "לא ידוע" },
            ]}
          />
        )}
      </Field>
      <Field label="מחיר שאושר על ידי היועץ" hint="כולל מע״מ. קודם לכל מחיר אחר.">
        {({ id, describedBy }) => <NumInput id={id} describedBy={describedBy} unit="₪" value={u.advisorPrice} onChange={(v) => update(u.id, { advisorPrice: v })} />}
      </Field>
      <div className="col-span-2 flex flex-wrap items-end gap-2 md:col-span-4 xl:col-span-6">
        <Button variant="secondary" onClick={onDone}>סיום</Button>
        <Button
          variant="ghost"
          onClick={() => {
            if (window.confirm("למחוק את הדירה מהמאגר?")) remove([u.id]);
          }}
        >
          <Trash2 aria-hidden className="size-5" />
          מחיקה
        </Button>
        <span className="text-[13px] text-ink-2">מקור: {provenanceText(u)}</span>
      </div>
    </div>
  );
}

type SortKey = "apartment" | "price" | "area" | "floor";

export function Inventory() {
  const p = useProject();
  const allUnits = useAdvisor((s) => s.units);
  const addUnits = useAdvisor((s) => s.addUnits);
  const toggleTaken = useAdvisor((s) => s.toggleTaken);
  const [rooms, setRooms] = useState("");
  const [building, setBuilding] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [status, setStatus] = useState<"all" | "available" | "taken">("all");
  const [sort, setSort] = useState<SortKey>("apartment");
  const [editing, setEditing] = useState<string | null>(null);

  const rows = useMemo(() => (p ? allUnits.filter((u) => u.projectId === p.id).map((u) => deriveUnit(p, u)) : []), [p, allUnits]);
  if (!p) return <ProjectNotFound />;
  const taken = new Set(p.takenUnitIds);
  const buildings = [...new Set(rows.map((r) => r.unit.building).filter(Boolean))].sort();
  const roomOptions = [...new Set(rows.map((r) => r.unit.rooms).filter(Boolean))].sort((a, b) => Number(a) - Number(b));
  const maxP = maybe(maxPrice);
  const filtered = rows
    .filter((r) => !rooms || r.unit.rooms === rooms)
    .filter((r) => !building || r.unit.building === building)
    .filter((r) => !maxP || (r.effective.amount !== null && r.effective.amount.lte(maxP)))
    .filter((r) => status === "all" || (status === "taken") === taken.has(r.unit.id));
  // Missing values always sort last, whatever the direction.
  const cmpDec = (a: Dec | null, b: Dec | null, desc = false) => (a === null && b === null ? 0 : a === null ? 1 : b === null ? -1 : desc ? b.cmp(a) : a.cmp(b));
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "price") return cmpDec(a.effective.amount, b.effective.amount);
    if (sort === "area") return cmpDec(maybe(a.unit.mainArea), maybe(b.unit.mainArea), true);
    if (sort === "floor") return cmpDec(a.floorNum, b.floorNum, true);
    return a.unit.building.localeCompare(b.unit.building, "he", { numeric: true }) || a.unit.apartment.localeCompare(b.unit.apartment, "he", { numeric: true });
  });
  const issues = rows.filter((r) => r.effective.amount === null).length;

  return (
    <>
      <PageHeader title={p.name || "פרויקט ללא שם"} crumbs={[{ href: "/advisor/projects", label: "פרויקטים" }]} />
      <Tabs items={projectTabs(p.id)} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button
          onClick={() => {
            const u = blankUnit(p.id);
            addUnits([u]);
            setEditing(u.id);
          }}
        >
          <Plus aria-hidden className="size-5" />
          הוספת דירה
        </Button>
        <Button variant="secondary" href={`/advisor/projects/${p.id}/import`}>
          <FileUp aria-hidden className="size-5" />
          ייבוא טופס ג׳4
        </Button>
        <span className="text-[14px] text-ink-2">
          {rows.length} דירות{p.declaredUnits && ` (מוצהר: ${p.declaredUnits})`} · {taken.size} סומנו כנבחרו
          {issues > 0 && <span className="font-semibold text-warning"> · {issues} בלי מחיר</span>}
        </span>
      </div>

      <Panel className="mb-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <Field label="חדרים">
            {({ id }) => <Select id={id} value={rooms} onChange={setRooms} options={[{ value: "", label: "הכל" }, ...roomOptions.map((r) => ({ value: r, label: r }))]} />}
          </Field>
          <Field label="בניין">
            {({ id }) => <Select id={id} value={building} onChange={setBuilding} options={[{ value: "", label: "הכל" }, ...buildings.map((b) => ({ value: b, label: b }))]} />}
          </Field>
          <Field label="מחיר עד">
            {({ id }) => <NumInput id={id} unit="₪" value={maxPrice} onChange={setMaxPrice} />}
          </Field>
          <Field label="זמינות">
            {({ id }) => (
              <Select
                id={id}
                value={status}
                onChange={setStatus}
                options={[
                  { value: "all", label: "הכל" },
                  { value: "available", label: "פנויות" },
                  { value: "taken", label: "נבחרו" },
                ]}
              />
            )}
          </Field>
          <Field label="מיון">
            {({ id }) => (
              <Select<SortKey>
                id={id}
                value={sort}
                onChange={setSort}
                options={[
                  { value: "apartment", label: "בניין ודירה" },
                  { value: "price", label: "מחיר (נמוך לגבוה)" },
                  { value: "area", label: "שטח (גדול לקטן)" },
                  { value: "floor", label: "קומה (גבוהה לנמוכה)" },
                ]}
              />
            )}
          </Field>
        </div>
      </Panel>

      <p role="status" className="mb-3 text-[14px] font-semibold text-ink-2">מוצגות {sorted.length} דירות</p>
      {rows.length === 0 ? (
        <EmptyState>אין דירות במאגר. הוסיפו דירה או ייבאו טופס ג׳4.</EmptyState>
      ) : (
        <>
          <ul aria-label="מאגר הדירות" className="grid gap-3 md:grid-cols-2 xl:hidden" data-testid="inventory-cards">
            {sorted.map((d) => (
              <RecordCard
                key={d.unit.id}
                title={d.title}
                highlight={editing === d.unit.id}
                headlineLabel={d.effective.kind ? PRICE_SOURCE_LABELS[d.effective.kind] : "אין מחיר"}
                headline={<V v={d.effective.amount} />}
                fields={[
                  ["חדרים · קומה", `${d.unit.rooms || "—"} · ${d.unit.floor || "—"}`],
                  ["שטח עיקרי", <V key="a" v={maybe(d.unit.mainArea)} kind="sqm" />],
                  ["זמינות", taken.has(d.unit.id) ? <StatusTag tone="negative">נבחרה</StatusTag> : <StatusTag tone="positive">פנויה</StatusTag>],
                ]}
                more={[
                  ["מרפסת", <V key="b" v={maybe(d.unit.balconyArea)} kind="sqm" />],
                  ["מחסן", <V key="s" v={maybe(d.unit.storageArea)} kind="sqm" />],
                  ["חניות", d.unit.parkingCount || "—"],
                  ["כיווני אוויר", d.unit.direction || "—"],
                  ["מחיר מחושב", d.formula?.status === "complete" ? <V key="f" v={d.formula.finalPriceRounded} /> : "חישוב חלקי"],
                  ["מחיר רשמי", <V key="o" v={d.officialGross} />],
                  ["מקור הנתונים", provenanceText(d.unit)],
                ]}
              >
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="secondary" className="!min-h-10 !px-3 text-[14px]" onClick={() => setEditing(editing === d.unit.id ? null : d.unit.id)}>
                    {editing === d.unit.id ? "סגירת עריכה" : "עריכה"}
                  </Button>
                  <Button variant="ghost" className="!min-h-10 !px-3 text-[14px]" onClick={() => toggleTaken(p.id, d.unit.id)}>
                    {taken.has(d.unit.id) ? "סימון כפנויה" : "סימון כנבחרה"}
                  </Button>
                </div>
                {editing === d.unit.id && (
                  <div className="mt-3 border-t border-line pt-3">
                    <UnitEditor u={d.unit} onDone={() => setEditing(null)} />
                  </div>
                )}
              </RecordCard>
            ))}
          </ul>
          <div className="hidden xl:block">
            <TableScroll label="טבלת מאגר הדירות">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    {["דירה", "חדרים", "קומה", "שטח", "מרפסת", "מחסן", "חניות", "מחיר לניתוח", "מחושב", "רשמי", "זמינות", "מקור", ""].map((h, i) => (
                      <th key={i} scope="col" className={th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((d) => (
                    <FragmentRow key={d.unit.id} d={d} taken={taken.has(d.unit.id)} editing={editing === d.unit.id} onEdit={() => setEditing(editing === d.unit.id ? null : d.unit.id)} onToggle={() => toggleTaken(p.id, d.unit.id)} />
                  ))}
                </tbody>
              </table>
            </TableScroll>
          </div>
        </>
      )}
    </>
  );
}

function FragmentRow({ d, taken, editing, onEdit, onToggle }: { d: UnitDerived; taken: boolean; editing: boolean; onEdit: () => void; onToggle: () => void }) {
  return (
    <>
      <tr className={taken ? "bg-page text-ink-2" : ""}>
        <th scope="row" className={`${td} text-start font-bold text-brand-deep`}>{d.title}</th>
        <td className={td}>{d.unit.rooms || "—"}</td>
        <td className={td}>{d.unit.floor || "—"}</td>
        <td className={td}><V v={maybe(d.unit.mainArea)} kind="sqm" /></td>
        <td className={td}><V v={maybe(d.unit.balconyArea)} kind="sqm" /></td>
        <td className={td}><V v={maybe(d.unit.storageArea)} kind="sqm" /></td>
        <td className={td}>{d.unit.parkingCount || "—"}</td>
        <td className={td}><PriceCell d={d} /></td>
        <td className={td}>{d.formula?.status === "complete" ? <V v={d.formula.finalPriceRounded} /> : d.formula ? <StatusTag tone="warning">חלקי</StatusTag> : "—"}</td>
        <td className={td}>
          <V v={d.officialGross} />
          {d.discrepancy?.significant && <span className="block text-[12px] font-semibold text-warning">פער מהמחושב</span>}
        </td>
        <td className={td}>
          <button type="button" onClick={onToggle} className="min-h-9 rounded-[6px] px-2 text-[13px] font-semibold hover:bg-cyan-light" aria-label={`${d.title}: ${taken ? "סימון כפנויה" : "סימון כנבחרה"}`}>
            {taken ? <StatusTag tone="negative">נבחרה</StatusTag> : <StatusTag tone="positive">פנויה</StatusTag>}
          </button>
        </td>
        <td className={`${td} text-[12px] text-ink-2`}>{provenanceText(d.unit)}</td>
        <td className={td}>
          <button type="button" onClick={onEdit} aria-expanded={editing} className="min-h-9 rounded-[6px] px-2 text-[14px] font-semibold text-brand hover:bg-cyan-light">
            {editing ? "סגירה" : "עריכה"}
          </button>
        </td>
      </tr>
      {editing && (
        <tr>
          <td colSpan={13} className="border-t border-line bg-cyan-light/30 p-4">
            <UnitEditor u={d.unit} onDone={onEdit} />
          </td>
        </tr>
      )}
    </>
  );
}

export function G4Import() {
  const p = useProject();
  const addUnits = useAdvisor((s) => s.addUnits);
  const removeUnits = useAdvisor((s) => s.removeUnits);
  const units = useAdvisor((s) => s.units);
  const [table, setTable] = useState<ExtractedTable | null>(null);
  const [source, setSource] = useState<{ kind: "g4_pdf" | "paste"; fileName?: string } | null>(null);
  const [mapping, setMapping] = useState<(UnitField | "")[]>([]);
  const [headerRow, setHeaderRow] = useState(-1);
  const [reversed, setReversed] = useState(false);
  const [paste, setPaste] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replace, setReplace] = useState(false);
  const [done, setDone] = useState<number | null>(null);

  const shown = useMemo(() => {
    if (!table) return null;
    if (!reversed) return table;
    return { ...table, rows: table.rows.map((r) => ({ ...r, cells: r.cells.map(fixReversedHebrew) })) };
  }, [table, reversed]);
  const mapped = useMemo(() => (shown ? mapRows(shown.rows, mapping, headerRow) : []), [shown, mapping, headerRow]);
  if (!p) return <ProjectNotFound />;
  const rec = reconcile(mapped, p.declaredUnits);
  const existing = units.filter((u) => u.projectId === p.id);

  const load = (t: ExtractedTable, src: { kind: "g4_pdf" | "paste"; fileName?: string }) => {
    const h = findHeaderRow(t.rows);
    setTable(t);
    setSource(src);
    setHeaderRow(h);
    setMapping(h >= 0 ? autoMapColumns(t.rows[h]!.cells) : Array.from({ length: t.columnCount }, () => ""));
    setDone(null);
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const res = await extractPdfText(file);
      if (res.noText) {
        setError("לא נמצא טקסט בקובץ (כנראה מסמך סרוק). זיהוי טקסט מתמונה (OCR) לא נתמך כרגע. אפשר להדביק את הטבלה מאקסל או להזין ידנית.");
        setTable(null);
      } else load(itemsToTable(res.items), { kind: "g4_pdf", fileName: file.name });
    } catch (e) {
      setError(e instanceof Error ? e.message : "קריאת הקובץ נכשלה.");
    } finally {
      setBusy(false);
    }
  };

  const approve = () => {
    if (!source) return;
    const newUnits = mappedToUnits(mapped, p.id, source);
    if (replace && existing.length) removeUnits(existing.map((u) => u.id));
    addUnits(newUnits);
    setDone(newUnits.length);
    setTable(null);
  };

  return (
    <>
      <PageHeader title={p.name || "פרויקט ללא שם"} crumbs={[{ href: "/advisor/projects", label: "פרויקטים" }]} />
      <Tabs items={projectTabs(p.id)} />
      {done !== null && (
        <Note tone="positive" className="mb-4" title="הייבוא הושלם">
          {done} דירות נוספו למאגר. <a href={`/advisor/projects/${p.id}/inventory`} className="font-bold text-brand underline">למאגר הדירות</a>
        </Note>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="קובץ PDF">
          <p className="mb-3 text-[15px] text-ink-2">הקובץ נקרא בדפדפן בלבד ולא נשלח לשום מקום. המסמך מטופל כנתונים בלבד.</p>
          <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-[18px] border-2 border-dashed border-brand/40 bg-cyan-light/30 p-4 text-center font-semibold text-brand-deep hover:bg-cyan-light/60">
            <FileUp aria-hidden className="size-6" />
            {busy ? "קורא את הקובץ…" : "בחירת טופס ג׳4 (PDF)"}
            <input type="file" accept="application/pdf,.pdf" className="sr-only" disabled={busy} onChange={(e) => void onFile(e.target.files?.[0])} />
          </label>
          {error && <Note tone="negative" className="mt-3">{error}</Note>}
        </Panel>
        <Panel title="הדבקה מאקסל או מגוגל שיטס">
          <Field label="שורות הטבלה, כולל שורת הכותרות" hint="מעתיקים את הטבלה (Ctrl+C) ומדביקים כאן. גם CSV עובד.">
            {({ id, describedBy }) => (
              <textarea
                id={id}
                aria-describedby={describedBy}
                rows={5}
                value={paste}
                onChange={(e) => setPaste(e.target.value)}
                className="w-full rounded-[10px] border border-line bg-surface p-3 font-mono text-[13px]"
                dir="auto"
              />
            )}
          </Field>
          <Button className="mt-3" variant="secondary" disabled={!paste.trim()} onClick={() => load(parsePasted(paste), { kind: "paste" })}>
            קריאת הטבלה
          </Button>
        </Panel>
      </div>

      {shown && (
        <section aria-labelledby="review-title" className="mt-8">
          <h2 id="review-title" className="text-[24px] font-black text-brand-deep">בדיקה לפני אישור</h2>
          <p className="mt-1 text-[15px] text-ink-2">בחרו לכל עמודה איזה שדה היא מייצגת. שורות כותרת חוזרות, סיכומים ושורות ריקות מדולגות. תא ריק נשאר ריק ולא הופך ל-0.</p>
          <div className="mt-4 flex flex-wrap items-end gap-4">
            <Field label="שורת הכותרות">
              {({ id }) => (
                <Select
                  id={id}
                  value={String(headerRow)}
                  onChange={(v) => setHeaderRow(Number(v))}
                  options={[{ value: "-1", label: "אין" }, ...shown.rows.slice(0, 30).map((r, i) => ({ value: String(i), label: `עמ׳ ${r.page}, שורה ${r.row}: ${r.cells.filter(Boolean).slice(0, 3).join(" | ")}` }))]}
                />
              )}
            </Field>
            <Checkbox checked={reversed} onChange={setReversed}>העברית מוצגת הפוך (היפוך טקסט)</Checkbox>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="reconciliation">
            {[
              ["דירות לייבוא", String(rec.imported)],
              ["מוצהר בפרויקט", rec.declared === null ? "—" : String(rec.declared)],
              ["הפרש", rec.difference === null ? "—" : String(rec.difference)],
              ["שורות לבדיקה", String(rec.withProblems)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-[18px] border border-line bg-surface p-3">
                <dt className="text-[13px] text-ink-2">{k}</dt>
                <dd className="text-[24px] font-black text-brand-deep">{v}</dd>
              </div>
            ))}
          </dl>
          {rec.difference !== null && rec.difference !== 0 && (
            <Note tone="warning" className="mt-3">מספר הדירות לייבוא שונה מהמספר המוצהר. בדקו שלא חסרים עמודים או שורות.</Note>
          )}
          {rec.duplicates.length > 0 && <Note tone="warning" className="mt-3">מפתחות כפולים (מגרש/בניין/דירה): {rec.duplicates.join(", ")}</Note>}

          <div className="mt-4">
            <TableScroll label="טבלה לבדיקה">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th scope="col" className={th}>מקור</th>
                    {mapping.map((m, col) => (
                      <th key={col} scope="col" className={`${th} min-w-32`}>
                        <label className="sr-only" htmlFor={`map-${col}`}>שדה לעמודה {col + 1}</label>
                        <select
                          id={`map-${col}`}
                          value={m}
                          onChange={(e) => setMapping(mapping.map((x, i) => (i === col ? (e.target.value as UnitField | "") : x)))}
                          className="h-9 w-full rounded-[6px] border border-line bg-surface px-1 text-[13px] font-semibold text-ink"
                        >
                          <option value="">לא בשימוש</option>
                          {UNIT_FIELDS.map((f) => (
                            <option key={f} value={f}>{UNIT_FIELD_LABELS[f]}</option>
                          ))}
                        </select>
                      </th>
                    ))}
                    <th scope="col" className={th}>מצב</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.rows.map((r, i) => {
                    const m = mapped[i]!;
                    return (
                      <tr key={i} className={m.skipped ? "text-ink-2/70" : m.problems.length ? "bg-warning-bg" : ""}>
                        <td className={`${td} text-[12px] text-ink-2`}>עמ׳ {r.page} · {r.row}</td>
                        {mapping.map((_, col) => (
                          <td key={col} className={td} dir="auto">{r.cells[col] ?? ""}</td>
                        ))}
                        <td className={`${td} text-[12.5px]`}>
                          {m.skipped ? m.skipReason : m.problems.length ? <span className="font-semibold text-warning">{m.problems.join(" · ")}</span> : <CheckCircle2 aria-label="תקין" className="size-4 text-positive" />}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TableScroll>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Button onClick={approve} disabled={rec.imported === 0}>אישור והוספה למאגר ({rec.imported})</Button>
            {existing.length > 0 && <Checkbox checked={replace} onChange={setReplace}>להחליף את {existing.length} הדירות הקיימות בפרויקט</Checkbox>}
          </div>
          {rec.withProblems > 0 && <p className="mt-2 text-[14px] text-warning">שורות עם בעיות ייכנסו למאגר כמו שהן. אפשר לתקן אותן אחר כך במאגר הדירות.</p>}
        </section>
      )}
    </>
  );
}
