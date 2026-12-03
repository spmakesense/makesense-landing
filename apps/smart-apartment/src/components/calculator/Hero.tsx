import { ArrowDown } from "lucide-react";
import { ADVISOR } from "@/lib/brand";

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden bg-brand-deep text-white">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 pt-10 md:grid-cols-[1.25fr_0.75fr] md:gap-10 md:px-8 md:pt-16">
        <div className="pb-10 md:pb-16">
          <p className="mb-4 text-[15px] font-semibold tracking-wide text-cyan-light">בוחרים דירה נכון · מחשבון לזוכי הגרלות דיור</p>
          <h1 id="hero-title" className="text-[34px] font-black leading-[1.08] md:text-[56px]">
            זכיתם בהגרלה?
            <br />
            <span className="text-turquoise">עכשיו בוחרים דירה נכון.</span>
          </h1>
          <p className="mt-5 max-w-[34ch] text-[20px] font-medium leading-snug text-white md:text-[22px]">
            מתכננים את הרכישה, בודקים את המימון ובוחרים את הדירה שמתאימה לכם.
          </p>
          <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-white/85">
            בדקו כמה תעלה הדירה, כמה הון עצמי תצטרכו, מה יהיה החזר המשכנתה ואיזו דירה מתאימה לצרכים וליכולת הכלכלית
            שלכם.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#project"
              className="inline-flex min-h-12 items-center gap-2 rounded-[8px] bg-white px-6 text-[17px] font-bold text-brand-deep transition-colors duration-150 hover:bg-cyan-light"
            >
              בואו נחשב את מחיר הדירה
              <ArrowDown aria-hidden className="size-5" />
            </a>
            <span className="text-[14px] text-white/75">בלי הרשמה ובלי להשאיר פרטים</span>
          </div>
          <dl className="mt-10 grid max-w-[560px] grid-cols-3 gap-4 border-t border-white/20 pt-5 text-[14px]">
            <div>
              <dt className="text-white/70">מחיר הדירה</dt>
              <dd className="font-bold">כולל מע״מ והנחה</dd>
            </div>
            <div>
              <dt className="text-white/70">משכנתה</dt>
              <dd className="font-bold">15 עד 30 שנה</dd>
            </div>
            <div>
              <dt className="text-white/70">תשואה ותזרים</dt>
              <dd className="font-bold">לכל סוג דירה</dd>
            </div>
          </dl>
        </div>
        <figure className="relative mx-auto flex w-full max-w-[360px] flex-col self-end md:max-w-none">
          <div className="overflow-hidden rounded-t-[12px] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/advisor-portrait.jpg"
              alt={`${ADVISOR.name}, ${ADVISOR.title}`}
              width={440}
              height={970}
              className="mx-auto h-[300px] w-auto object-cover object-top md:h-[420px]"
            />
          </div>
          <figcaption className="bg-brand px-5 py-4">
            <p className="text-[20px] font-extrabold leading-tight">{ADVISOR.name}</p>
            <p className="text-[15px] text-white/85">{ADVISOR.title}</p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
