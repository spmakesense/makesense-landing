import { ArrowDown, Sparkles } from "lucide-react";
import { ADVISOR } from "@/lib/brand";
import { HeroPreview } from "./HeroPreview";
import { ASSET } from "@/lib/assets";

const STEPS = [
  { n: "01", title: "מחיר הדירה" },
  { n: "02", title: "הון עצמי ומשכנתה" },
  { n: "03", title: "איזו דירה מתאימה" },
  { n: "04", title: "דוח לפגישה" },
];

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate -mt-[112px] overflow-hidden pt-[112px] md:-mt-[124px] md:pt-[124px]">
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(180deg,#000_55%,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(32,175,194,0.20),transparent_65%)]" />

      <div className="mx-auto grid max-w-[1200px] items-start gap-8 px-4 pb-10 pt-8 md:px-8 md:pb-16 md:pt-14 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12">
        <div className="text-center lg:text-start">
          <p className="inline-flex items-center gap-2 rounded-full border border-sun/50 bg-sun-bg px-3 py-1 text-[14px] font-bold text-sun-ink">
            <Sparkles aria-hidden className="size-4" />
            מחשבון לזוכי הגרלות דיור
          </p>
          <h1 id="hero-title" className="mt-5 text-[38px] font-black leading-[1.08] tracking-tight text-ink md:text-[56px] xl:text-[62px]">
            זכיתם בהגרלה?
            <br />
            <span className="bg-gradient-to-l from-brand to-teal bg-clip-text text-transparent">עכשיו בוחרים דירה נכון.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-[34ch] text-[18px] leading-snug text-ink-2 md:text-[21px] lg:mx-0">
            מחשבים את מחיר הדירה, בודקים את המימון ו<strong className="font-bold text-ink">מגיעים ליום הבחירה עם החלטה</strong>.
          </p>

          <ol aria-label="מה עושים כאן" className="mx-auto mt-6 flex max-w-[520px] flex-wrap justify-center gap-2 lg:mx-0 lg:justify-start">
            {STEPS.map((s) => (
              <li key={s.n} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-[14px] font-semibold text-ink shadow-soft">
                <span className="tabular text-[12px] font-bold text-brand">{s.n}</span>
                {s.title}
              </li>
            ))}
          </ol>

          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <a
              href="#project"
              className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-[14px] bg-brand px-7 text-[18px] font-extrabold text-white shadow-[0_10px_24px_rgba(0,74,173,0.3)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-brand-deep sm:w-auto"
            >
              בואו נחשב את מחיר הדירה
              <ArrowDown aria-hidden className="size-5" />
            </a>
            <span className="text-[14px] text-ink-2">בלי הרשמה ובלי להשאיר פרטים</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[440px] lg:pt-2">
          <HeroPreview />
          <figure className="mt-3 flex items-center gap-3 rounded-[18px] border border-line/80 bg-surface/90 p-3 shadow-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ASSET.portrait} alt="" width={440} height={970} className="h-14 w-14 shrink-0 rounded-full bg-cyan-light object-cover object-top" />
            <figcaption>
              <p className="text-[16px] font-extrabold leading-tight text-ink">{ADVISOR.name}</p>
              <p className="text-[14px] text-ink-2">{ADVISOR.title}</p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
