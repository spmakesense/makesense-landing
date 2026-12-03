import { ArrowDown } from "lucide-react";
import { ADVISOR } from "@/lib/brand";
import { HeroPreview } from "./HeroPreview";

const STEPS = [
  { n: "1", title: "מחיר הדירה", text: "כולל מע״מ והנחה" },
  { n: "2", title: "מימון", text: "הון עצמי והחזר חודשי" },
  { n: "3", title: "החלטה", text: "השוואה, תשואה ודוח" },
];

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-brand-deep text-white">
      {/* Decorative geometry, matching the brand band */}
      <svg aria-hidden viewBox="0 0 600 600" className="pointer-events-none absolute -bottom-40 -left-40 -z-10 w-[560px] opacity-90 md:-left-24 md:w-[760px]">
        <polygon points="0,600 0,250 350,600" fill="#20afc2" opacity="0.18" />
        <polygon points="90,600 430,170 540,170 230,600" fill="#004aad" opacity="0.6" />
        <polygon points="330,600 560,320 600,370 420,600" fill="#20afc2" opacity="0.2" />
      </svg>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_85%_0%,rgba(32,175,194,0.22),transparent_55%)]" />

      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 pb-12 pt-10 md:px-8 md:pb-20 md:pt-16 lg:grid-cols-[1.3fr_0.7fr] lg:gap-12">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[14px] font-semibold text-cyan-light">
            <span aria-hidden className="size-2 rounded-full bg-turquoise" />
            מחשבון לזוכי הגרלות דיור
          </p>
          <h1 id="hero-title" className="mt-5 text-[40px] font-black leading-[1.04] tracking-tight md:text-[56px] xl:text-[60px]">
            זכיתם בהגרלה?
            <br />
            <span className="text-turquoise">עכשיו בוחרים דירה נכון.</span>
          </h1>
          <p className="mt-5 max-w-[30ch] text-[20px] font-medium leading-snug md:text-[23px]">
            מתכננים את הרכישה, בודקים את המימון ובוחרים את הדירה שמתאימה לכם.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a
              href="#project"
              className="inline-flex min-h-13 items-center gap-2 rounded-[8px] bg-white px-7 text-[18px] font-extrabold text-brand-deep shadow-[0_8px_24px_rgba(0,20,60,0.3)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-cyan-light"
            >
              בואו נחשב את מחיר הדירה
              <ArrowDown aria-hidden className="size-5" />
            </a>
            <span className="text-[15px] text-white/80">בלי הרשמה ובלי להשאיר פרטים</span>
          </div>

          <ol className="mt-10 grid max-w-[600px] grid-cols-3 gap-3 md:mt-12">
            {STEPS.map((s) => (
              <li key={s.n} className="border-t-2 border-turquoise pt-3">
                <span aria-hidden className="text-[13px] font-bold text-cyan-light">שלב {s.n}</span>
                <p className="text-[16px] font-extrabold leading-tight md:text-[18px]">{s.title}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-white/75 md:text-[14px]">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative lg:pt-4">
          <HeroPreview />
          <figure className="mt-4 flex items-center gap-4 rounded-[12px] bg-white/10 p-3 backdrop-blur-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/advisor-portrait.jpg"
              alt=""
              width={440}
              height={970}
              className="h-16 w-16 shrink-0 rounded-full bg-white object-cover object-top"
            />
            <figcaption>
              <p className="text-[17px] font-extrabold leading-tight">{ADVISOR.name}</p>
              <p className="text-[14px] text-white/80">{ADVISOR.title}</p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
