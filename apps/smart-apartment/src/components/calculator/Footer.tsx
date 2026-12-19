import { ADVISOR } from "@/lib/brand";
import { ASSET } from "@/lib/assets";

export function SiteFooter() {
  return (
    <footer className="bg-brand-deep pb-28 text-white lg:pb-0">
      <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5 px-4 py-12 text-center md:px-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ASSET.logoMarkWhite} alt="MAKE SENSE — יעוץ פיננסי וליווי לחופש כלכלי" width={1534} height={565} className="h-10 w-auto md:h-12" />
        <div className="text-[13px] leading-relaxed text-white/70">
          <p className="font-semibold text-white">{ADVISOR.name} · {ADVISOR.title}</p>
          <p className="mt-2">
            המחשבון הוא כלי עזר להערכה ואינו מהווה ייעוץ פיננסי, משפטי או אישור למימון. החישובים מבוססים על הנתונים שהוזנו ועל הנחות להמחשה.
            יש לבדוק את פרטי ההגרלה באתר הרשמי, את תנאי המכרז ואת תנאי המימון מול הבנק לפני קבלת החלטה. ההנחיות של היזם הן הקובעות.
          </p>
          <p className="mt-2">הנתונים שתזינו נשמרים רק בדפדפן שלכם ולא נשלחים לשום שרת.</p>
        </div>
      </div>
    </footer>
  );
}
