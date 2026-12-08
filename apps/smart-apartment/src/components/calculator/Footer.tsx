import { ADVISOR } from "@/lib/brand";
import { ASSET } from "@/lib/assets";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface pb-24 lg:pb-0">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-10 md:flex-row md:items-start md:justify-between md:px-8">
        <div className="max-w-[340px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ASSET.logoFullBlue} alt="MAKE SENSE — יעוץ פיננסי וליווי לחופש כלכלי" className="h-20 w-auto" />
        </div>
        <div className="max-w-[640px] text-[13px] leading-relaxed text-ink-2">
          <p className="font-semibold text-ink">{ADVISOR.name} · {ADVISOR.title}</p>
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
