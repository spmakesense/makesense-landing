import { Button } from "../ui";

const NAV = [
  { href: "#project", label: "נתוני הפרויקט" },
  { href: "#apartments", label: "סוגי דירות" },
  { href: "#prices", label: "מחירים" },
  { href: "#mortgage", label: "משכנתה" },
  { href: "#rental", label: "תשואה" },
  { href: "#guide", label: "מדריך" },
  { href: "#report", label: "דוח" },
];

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 md:px-8">
        <a href="#top" className="flex shrink-0 items-center" aria-label="MAKE SENSE — לראש העמוד">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-mark-blue.png" alt="MAKE SENSE" width={1534} height={565} className="h-9 w-auto" />
        </a>
        <nav aria-label="פרקי המחשבון" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  className="rounded-[8px] px-2.5 py-2 text-[15px] font-medium text-ink-2 transition-colors duration-150 hover:bg-cyan-light hover:text-brand-deep"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Button href="#consult" className="!px-4 text-[15px]">
          לתיאום פגישת ייעוץ
        </Button>
      </div>
    </header>
  );
}
