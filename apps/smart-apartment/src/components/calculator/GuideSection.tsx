import { ArrowLeft, Check } from "lucide-react";
import { FLOWPAGES } from "@/lib/runtime";
import { FAQ, GUIDE, SELECTION_DAY_CHECKLIST, SELECTION_DAY_INTRO } from "@/lib/content/guide";
import { Chapter } from "../ui";

export function GuideSection() {
  return (
    <Chapter
      id="guide"
      number="05"
      title="מה חשוב לדעת לפני הבחירה"
      intro="עקרונות מעשיים לבחירה, לחוזה ולמימון. בכל מקרה, תנאי המכרז והיזם הם הקובעים."
    >
      {!FLOWPAGES && (
        <a
          href="/mortgage-guide"
          className="mb-6 flex items-center justify-between gap-4 rounded-full border border-brand/30 bg-cyan-light px-6 py-4 transition-colors duration-150 hover:border-brand md:p-5"
          data-testid="mortgage-guide-link"
        >
          <span>
            <span className="block text-[18px] font-extrabold text-brand-deep md:text-[20px]">מדריך משכנתה ללווה: מפת הדרך</span>
            <span className="mt-0.5 block text-[15px] text-ink-2">מאישור עקרוני ועד שהכסף עובר לקבלן, בשפה פשוטה.</span>
          </span>
          <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white"><ArrowLeft className="size-5" /></span>
        </a>
      )}
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="ui-panel flex flex-col divide-y divide-line rounded-[18px] border border-line bg-surface shadow-soft">
          {GUIDE.map((g, i) => (
            <details key={g.id} className="group" open={i === 0}>
              <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 px-5 py-3 md:px-6">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full border border-turquoise bg-cyan-light text-[15px] font-black text-brand">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[19px] font-extrabold text-brand-deep">{g.title}</span>
              </summary>
              <div className="px-5 pb-5 md:ps-[72px] md:pe-6">
                <p className="mb-3 font-semibold text-ink">{g.lead}</p>
                <ul className="flex flex-col gap-2.5">
                  {g.points.map((p) => (
                    <li key={p} className="flex gap-2.5 text-[16px] leading-relaxed">
                      <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-turquoise" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>

        <aside aria-labelledby="checklist-title" className="self-start rounded-[28px] bg-brand-deep p-6 text-white shadow-raised md:p-7">
          <h3 id="checklist-title" className="text-[22px] font-black">מה להביא ליום הבחירה</h3>
          <p className="mt-3 whitespace-pre-line text-[16px] text-white/90">{SELECTION_DAY_INTRO}</p>
          <ul className="mt-4 flex flex-col gap-3">
            {SELECTION_DAY_CHECKLIST.map((item) => (
              <li key={item} className="flex gap-3 text-[16px] leading-snug">
                <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-sky" />
                {item}
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="mt-10">
        <h3 className="mb-4 text-[24px] font-black text-brand-deep">שאלות נפוצות</h3>
        <dl className="grid gap-x-8 gap-y-5 md:grid-cols-2">
          {FAQ.map((f) => (
            <div key={f.q} className="border-t-2 border-line pt-3">
              <dt className="text-[17px] font-bold text-ink">{f.q}</dt>
              <dd className="mt-1 text-[16px] text-ink-2">{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Chapter>
  );
}
