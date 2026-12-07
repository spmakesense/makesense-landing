import { ADVISOR } from "@/lib/brand";
import { ILLUSTRATION_NOTE, SCHEDULE_COLUMNS, SCHEDULE_DISCLAIMER, todayHe, UNIT_COLUMNS, unitsFor } from "@/lib/advisor/exportShared";
import type { PresentationModel } from "@/lib/advisor/presentation";

/**
 * Print-only version of the presentation: a cover and one landscape A4 page per visible slide.
 * "Save as PDF" in the browser's print dialog turns it into the client's PDF (selectable text, RTL, embedded fonts).
 * Reads only the allow-listed PresentationModel.
 */
const th = "border border-[#cfd9e4] bg-[#004aad] px-2 py-1.5 text-start text-[10.5pt] font-bold text-white";
const td = "border border-[#dfe6ee] px-2 py-1.5 text-[10.5pt] tabular";

function Page({ m, n, total, title, children }: { m: PresentationModel; n: number; total: number; title: string; children: React.ReactNode }) {
  return (
    <section className="print-slide flex flex-col">
      <header className="flex items-center justify-between border-b-2 border-[#20afc2] pb-2">
        <div>
          <p className="text-[10pt] font-bold text-[#08798b]">{[m.clientLabel, m.projectName].filter(Boolean).join(" · ")}</p>
          <h2 className="text-[22pt] font-black leading-tight text-[#17334d]">{title}</h2>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-mark-blue.png" alt="MAKE SENSE" className="h-[11mm] w-auto" />
      </header>
      <div className="flex-1 pt-4">{children}</div>
      <footer className="flex items-end justify-between gap-4 border-t border-[#dfe6ee] pt-1.5 text-[8.5pt] text-[#526273]">
        <span>{m.verification} {ILLUSTRATION_NOTE}</span>
        <span className="shrink-0 tabular">{n} / {total}</span>
      </footer>
    </section>
  );
}

export function PrintDeck({ m }: { m: PresentationModel }) {
  const total = m.slides.length + 1;
  return (
    <div className="print-deck hidden print:block" dir="rtl">
      <style>{`@page { size: A4 landscape; margin: 10mm; }
        .print-slide { height: 186mm; break-after: page; overflow: hidden; }
        .print-slide:last-child { break-after: auto; }`}</style>

      <section className="print-slide flex flex-col justify-between rounded-[6mm] bg-[#00377d] p-[14mm] text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-mark-white.png" alt="MAKE SENSE" className="h-[16mm] w-auto self-start" />
        <div>
          <h1 className="text-[36pt] font-black leading-tight">סיכום פגישת ייעוץ</h1>
          <p className="mt-2 text-[18pt] text-[#ddf3f7]">{[m.clientLabel, m.projectName].filter(Boolean).join(" · ") || "—"}</p>
          <p className="mt-1 text-[13pt] text-[#ddf3f7]">{todayHe()}</p>
        </div>
        <div>
          <p className="text-[14pt] font-bold">{ADVISOR.name} · {ADVISOR.title}</p>
          <p className="mt-1 text-[9pt] text-[#ddf3f7]">{m.verification} {ILLUSTRATION_NOTE}</p>
        </div>
      </section>

      {m.slides.map((s, i) => (
        <Page key={s.key} m={m} n={i + 2} total={total} title={s.label}>
          {s.key === "summary" && (
            <dl className="grid grid-cols-2 gap-[6mm]">
              {m.summary.map((x) => (
                <div key={x.label} className="rounded-[4mm] bg-[#004aad] p-[7mm] text-white">
                  <dt className="text-[13pt] text-[#ddf3f7]">{x.label}</dt>
                  <dd className="tabular mt-1 text-[30pt] font-black">{x.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {(s.key === "ranked" || s.key === "compare" || s.key === "shortlist") && (
            <>
              {s.key === "shortlist" && (
                <p className="mb-3 rounded-[3mm] bg-[#ddf3f7] px-3 py-2 text-[12pt]">
                  <strong>הבחירה הבאה: </strong>
                  {m.nextChoice ?? "אין דירה פנויה ברשימה"} · {m.selectionRisk}
                </p>
              )}
              {unitsFor(m, s.key).length === 0 ? (
                <p className="text-[13pt] text-[#526273]">אין דירות להצגה.</p>
              ) : (
                <table className="w-full border-collapse">
                  <thead>
                    <tr>{UNIT_COLUMNS.map((c) => <th key={c.label} className={th}>{c.label}</th>)}</tr>
                  </thead>
                  <tbody>
                    {unitsFor(m, s.key).map((u, r) => (
                      <tr key={u.id} className={r % 2 ? "bg-[#f4f7fb]" : ""}>
                        {UNIT_COLUMNS.map((c) => <td key={c.label} className={td}>{c.get(u, r)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}

          {s.key === "schedule" &&
            (m.schedule.length === 0 ? (
              <p className="text-[13pt] text-[#526273]">טרם הוגדר לוח תשלומים.</p>
            ) : (
              <>
                {m.scheduleFor && <p className="mb-2 text-[14pt] font-bold text-[#00377d]">{m.scheduleFor}</p>}
                <table className="w-full border-collapse">
                  <thead>
                    <tr>{SCHEDULE_COLUMNS.map((c) => <th key={c.label} className={th}>{c.label}</th>)}</tr>
                  </thead>
                  <tbody>
                    {m.schedule.map((r, k) => (
                      <tr key={k} className={k % 2 ? "bg-[#f4f7fb]" : ""}>
                        {SCHEDULE_COLUMNS.map((c) => <td key={c.label} className={td}>{c.get(r)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-[10pt] text-[#526273]">{[m.scheduleNote, SCHEDULE_DISCLAIMER].filter(Boolean).join(" ")}</p>
              </>
            ))}

          {s.key === "documents" && (
            <ul className="grid grid-cols-2 gap-[3mm]">
              {m.documents.map((d) => (
                <li key={d.label} className="rounded-[3mm] border border-[#dfe6ee] px-3 py-2 text-[13pt]">
                  <span className={d.ready ? "font-bold text-[#247453]" : "text-[#526273]"}>{d.ready ? "✓" : "○"}</span> {d.label}
                  {!d.ready && <span className="text-[10pt] text-[#526273]"> (לא מוכן)</span>}
                </li>
              ))}
            </ul>
          )}

          {s.key === "notes" && (
            <div className="rounded-[4mm] border border-[#dfe6ee] p-[7mm]">
              <p className="whitespace-pre-line break-words text-[15pt] leading-relaxed">{m.clientNotes || "—"}</p>
              <p className="mt-6 text-[12pt] font-bold text-[#00377d]">{ADVISOR.name} · {ADVISOR.title}</p>
            </div>
          )}
        </Page>
      ))}
    </div>
  );
}
