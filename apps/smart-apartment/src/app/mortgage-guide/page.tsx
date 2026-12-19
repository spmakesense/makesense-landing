import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check, ExternalLink, Lightbulb } from "lucide-react";
import { SiteFooter } from "@/components/calculator/Footer";
import { ADVISOR } from "@/lib/brand";
import { ASSET } from "@/lib/assets";
import { GLOSSARY, KEY_FACTS, MORTGAGE_GUIDE_SOURCES, ROAD_MAP, TRACKS } from "@/content/mortgageGuide";

export const metadata: Metadata = {
  title: "מדריך משכנתה ללווה: מפת הדרך | שיראל פרגר — MAKE SENSE",
  description: "התהליך לקבלת משכנתה בשפה פשוטה: מאישור עקרוני ועד שהכסף עובר לקבלן. למי שזכו בדירה בהנחה.",
};

export default function MortgageGuidePage() {
  return (
    <div className="theme-public">
      <a href="#road" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-[8px] focus:bg-white focus:px-4 focus:py-2 focus:text-brand">
        דילוג למפת הדרך
      </a>
      <header className="no-print bg-brand-deep text-white">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between gap-3 px-4 md:h-16 md:px-8">
          <Link href="/calculator" className="flex min-w-0 items-center gap-3" aria-label="שיראל פרגר, יועץ משכנתאות — למחשבון">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ASSET.logoMarkWhite} alt="" width={1534} height={565} className="h-6 w-auto shrink-0 md:h-8" />
            <span className="h-7 w-px bg-white/25" aria-hidden />
            <span className="truncate text-[15px] font-bold md:text-[16px]">שיראל פרגר</span>
          </Link>
          <nav aria-label="קישורים" className="flex shrink-0 items-center gap-2">
            <Link href="/calculator" className="hidden min-h-10 items-center rounded-[10px] px-3 text-[15px] font-semibold text-white/90 hover:bg-white/10 sm:inline-flex">
              למחשבון
            </Link>
            <a href={ADVISOR.whatsappHref} className="inline-flex min-h-10 items-center rounded-[10px] bg-white px-4 text-[15px] font-bold text-brand-deep hover:bg-cyan-light">
              לשיחה עם שיראל
            </a>
          </nav>
        </div>
      </header>

      <main>
        {/* Intro */}
        <section className="bg-brand-deep pb-10 pt-8 text-white md:pb-14 md:pt-12">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <p className="text-[14px] font-semibold text-sky">מדריך ללווה</p>
            <h1 className="mt-2 max-w-[20ch] text-[32px] font-extrabold leading-[1.1] md:text-[52px]">המשכנתה שלכם, צעד אחר צעד</h1>
            <p className="mt-4 max-w-[58ch] text-[17px] leading-relaxed text-white/85 md:text-[19px]">
              זכיתם בדירה מקבלן? זו הדרך מהתקציב ועד שהכסף עובר לקבלן, בשפה פשוטה. {ROAD_MAP.length} תחנות, ומה מכינים בכל אחת.
            </p>
            {/* Road map overview: the stations at a glance. */}
            <ol aria-label="תחנות בדרך" className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-1 md:flex-wrap">
              {ROAD_MAP.map((s, i) => (
                <li key={s.id} className="shrink-0">
                  <a href={`#step-${s.id}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/25 px-3 text-[14px] font-semibold hover:bg-white/10">
                    <span className="tabular grid size-6 place-items-center rounded-full bg-white text-[12.5px] font-extrabold text-brand-deep">{i + 1}</span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Road map */}
        <section id="road" aria-labelledby="road-title" className="scroll-mt-4 py-10 md:py-16">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <h2 id="road-title" className="text-[26px] font-extrabold text-brand-deep md:text-[36px]">מפת הדרך</h2>
            <p className="mt-2 max-w-[60ch] text-[16px] text-ink-2 md:text-[18px]">כל תחנה: מה קורה, מה מכינים, וטיפ אחד שחוסך כסף או זמן.</p>
            <ol className="relative mt-8 flex flex-col gap-5 md:gap-6" data-testid="road-map">
              {/* The road: a line connecting the stations. */}
              <span aria-hidden className="absolute bottom-6 start-[19px] top-6 w-[3px] rounded bg-brand/20 md:start-[23px]" />
              {ROAD_MAP.map((s, i) => (
                <li key={s.id} id={`step-${s.id}`} className="relative grid scroll-mt-6 grid-cols-[40px_1fr] gap-3 md:grid-cols-[48px_1fr] md:gap-5">
                  <span
                    aria-hidden
                    className="tabular relative z-10 grid size-10 place-items-center rounded-full bg-brand-deep text-[17px] font-extrabold text-white ring-4 ring-page md:size-12 md:text-[19px]"
                  >
                    {i + 1}
                  </span>
                  <div className="rounded-[14px] border border-line/80 bg-surface p-4 shadow-soft md:p-6">
                    <h3 className="text-[20px] font-extrabold text-brand-deep md:text-[23px]">
                      <span className="sr-only">תחנה {i + 1}: </span>
                      {s.title}
                    </h3>
                    <p className="mt-1.5 text-[16px] leading-relaxed md:text-[17px]">{s.what}</p>
                    {s.prepare && (
                      <div className="mt-3">
                        <p className="text-[14px] font-bold text-ink-2">מה מכינים</p>
                        <ul className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                          {s.prepare.map((p) => (
                            <li key={p} className="flex gap-2 text-[15px] leading-snug">
                              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
                              {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {s.tip && (
                      <p className="mt-3 flex gap-2 rounded-[10px] bg-cyan-light/60 px-3 py-2.5 text-[15px] leading-relaxed">
                        <Lightbulb aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
                        <span>
                          <span className="font-bold">טיפ: </span>
                          {s.tip}
                        </span>
                      </p>
                    )}
                    {s.link && (
                      <Link href={s.link.href} className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-[15px] font-bold text-brand underline underline-offset-4">
                        {s.link.label}
                        <ArrowLeft aria-hidden className="size-4" />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Key numbers */}
        <section aria-labelledby="facts-title" className="bg-surface py-10 md:py-14">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <h2 id="facts-title" className="text-[24px] font-extrabold text-brand-deep md:text-[32px]">מספרים שכדאי להכיר</h2>
            <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4" data-testid="key-facts">
              {KEY_FACTS.map((f) => (
                <div key={f.label} className="rounded-[12px] border border-line bg-page p-4">
                  <dt className="text-[14px] font-semibold text-ink-2">{f.label}</dt>
                  <dd>
                    <span className="block text-[24px] font-extrabold text-brand-deep md:text-[28px]">{f.value}</span>
                    <span className="text-[13px] leading-snug text-ink-2">{f.note}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[13.5px] text-ink-2">
              הנתונים לפי מסמכי ההסבר של הבנקים (ראו מקורות למטה). ההוראות משתנות מעת לעת, ונדרשת בדיקת זכאות למימון מול היועץ והבנק.
            </p>
          </div>
        </section>

        {/* Tracks */}
        <section aria-labelledby="tracks-title" className="py-10 md:py-14">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <h2 id="tracks-title" className="text-[24px] font-extrabold text-brand-deep md:text-[32px]">המסלולים, בקצרה</h2>
            <p className="mt-2 max-w-[60ch] text-[16px] text-ink-2">רוב המשכנתאות משלבות כמה מסלולים. אין מסלול אחד שמתאים לכולם.</p>
            <ul className="mt-6 grid gap-3 md:grid-cols-2 md:gap-4">
              {TRACKS.map((t) => (
                <li key={t.name} className="rounded-[14px] border border-line/80 bg-surface p-4 shadow-soft md:p-5">
                  <h3 className="text-[19px] font-extrabold text-brand-deep">{t.name}</h3>
                  <p className="mt-1 text-[15.5px] leading-relaxed">{t.short}</p>
                  <dl className="mt-3 grid gap-1.5 text-[14.5px]">
                    <div className="flex gap-2">
                      <dt className="shrink-0 font-bold text-positive">יתרון:</dt>
                      <dd>{t.good}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="shrink-0 font-bold text-warning">לשים לב:</dt>
                      <dd>{t.watch}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Glossary */}
        <section aria-labelledby="glossary-title" className="bg-surface py-10 md:py-14">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <h2 id="glossary-title" className="text-[24px] font-extrabold text-brand-deep md:text-[32px]">מילון קצר</h2>
            <dl className="mt-6 grid gap-x-8 md:grid-cols-2">
              {GLOSSARY.map((g) => (
                <div key={g.term} className="border-b border-line py-3">
                  <dt className="text-[16px] font-extrabold text-ink">{g.term}</dt>
                  <dd className="mt-0.5 text-[15px] leading-relaxed text-ink-2">{g.def}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CTA */}
        <section aria-labelledby="cta-title" className="py-10 md:py-14">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <div className="flex flex-col gap-5 rounded-[16px] bg-brand-deep p-6 text-white md:flex-row md:items-center md:justify-between md:p-8">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ASSET.portrait} alt="" className="size-16 shrink-0 rounded-full bg-white object-cover object-top" />
                <div>
                  <h2 id="cta-title" className="text-[21px] font-extrabold md:text-[24px]">רוצים לעבור את הדרך עם ליווי?</h2>
                  <p className="mt-1 text-[15px] text-white/80">שיחת ייעוץ ראשונית ללא עלות · {ADVISOR.name}, {ADVISOR.title}</p>
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <a href={ADVISOR.whatsappHref} className="inline-flex min-h-12 items-center justify-center rounded-[10px] bg-white px-5 text-[16px] font-bold text-brand-deep hover:bg-cyan-light">
                  לתיאום שיחה בוואטסאפ
                </a>
                <Link href="/calculator" className="inline-flex min-h-12 items-center justify-center rounded-[10px] border border-white/40 px-5 text-[16px] font-semibold hover:bg-white/10">
                  למחשבון
                </Link>
              </div>
            </div>
            <p className="mt-4 text-[13px] text-ink-2">אין באמור ייעוץ פיננסי מותאם אישית ואין התחייבות לתוצאה; מומלץ לקבל ליווי אישי המתחשב במצבכם.</p>
          </div>
        </section>

        {/* Sources */}
        <section aria-labelledby="sources-title" className="pb-12">
          <div className="mx-auto max-w-[1100px] px-4 md:px-8">
            <h2 id="sources-title" className="text-[17px] font-extrabold text-ink">מקורות</h2>
            <p className="mt-1 text-[14px] text-ink-2">המדריך נכתב במילים שלנו על בסיס מסמכי ההסבר הציבוריים של הבנקים. המסמך המחייב הוא הסכם ההלוואה שלכם.</p>
            <ul className="mt-2 flex flex-col gap-1.5 text-[14px]">
              {MORTGAGE_GUIDE_SOURCES.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-brand underline underline-offset-2">
                    {s.name}
                    <ExternalLink aria-hidden className="size-3.5" />
                    <span className="sr-only">(נפתח בחלון חדש)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
