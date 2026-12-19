import { ArrowDown, Check } from "lucide-react";
import { ADVISOR } from "@/lib/brand";
import { ASSET } from "@/lib/assets";
import { HeroPreview } from "./HeroPreview";
import { LineArt } from "./LineArt";
import { SectionLink } from "./SectionLink";

const POINTS = ["כמה הדירה תעלה בפועל, כולל מע״מ", "כמה הון עצמי וכמה משכנתה תצטרכו", "איזה סוג דירה מתאים להחזר החודשי שלכם"];

/** Advisor-led hero: navy band, the advisor's photo and name up front, and a live price preview. */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden bg-brand-deep text-white">
      {/* Soft blue glow and an original line drawing of a residential street along the bottom edge. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(48,163,213,0.35),transparent_55%),radial-gradient(ellipse_at_90%_100%,rgba(0,74,173,0.55),transparent_60%)]" />
      <LineArt className="pointer-events-none absolute inset-x-0 bottom-0 h-28 text-white/[0.12] md:h-44" />

      <div className="relative mx-auto grid max-w-[1200px] gap-8 px-4 pb-24 pt-8 md:px-8 md:pb-36 md:pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-12">
        <div>
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ASSET.portrait}
              alt={`${ADVISOR.name}, ${ADVISOR.title}`}
              width={440}
              height={970}
              className="size-16 shrink-0 rounded-full border-2 border-sky bg-white object-cover object-top md:size-20"
            />
            <div className="leading-tight">
              <p className="text-[18px] font-bold md:text-[20px]">{ADVISOR.name}</p>
              <p className="text-[14px] text-white/75 md:text-[15px]">{ADVISOR.title}</p>
            </div>
          </div>

          {/* Two-tone headline: a heavy line and a light condensed line. */}
          <h1 id="hero-title" className="mt-7 text-[40px] font-black leading-[1.05] md:text-[64px]">
            זכיתם בדירה בהנחה?
            <br />
            <span className="accent block pt-1 text-[48px] text-sky md:text-[78px]">בואו נעשה את החשבון עד הסוף.</span>
          </h1>
          <p className="mt-4 max-w-[40ch] text-[17px] leading-relaxed text-white/85 md:text-[19px]">
            ממלאים כמה נתונים על הפרויקט והמצב שלכם, ורואים את התמונה המלאה לפני יום הבחירה.
          </p>

          <ul className="mt-5 grid gap-2 text-[16px] md:text-[17px]">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-2.5">
                <Check aria-hidden className="mt-1 size-5 shrink-0 text-sky" strokeWidth={3} />
                {p}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <SectionLink
              to="project"
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-white px-8 text-[18px] font-bold text-brand-deep shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition-colors duration-150 hover:bg-cyan-light sm:w-auto"
            >
              מתחילים לחשב
              <ArrowDown aria-hidden className="size-5" />
            </SectionLink>
            <a
              href="#consult"
              className="inline-flex min-h-14 w-full items-center justify-center rounded-full border border-sky/70 px-8 text-[18px] font-semibold text-white transition-colors duration-150 hover:bg-white/10 sm:w-auto"
            >
              מעדיפים לדבר קודם?
            </a>
          </div>
          <p className="mt-3 text-[13.5px] text-white/65">המחשבון פתוח לשימוש בלי הרשמה. הנתונים נשארים אצלכם בדפדפן.</p>
        </div>

        <div className="mx-auto w-full max-w-[420px]">
          <HeroPreview />
        </div>
      </div>
    </section>
  );
}
