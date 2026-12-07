"use client";

import { Building2, Calculator, LayoutDashboard, Users } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAdvisor } from "@/lib/advisor/store";

/** Restores the advisor's data from this browser after mount (avoids SSR hydration mismatch). */
export function useAdvisorHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        setHydrated(true);
      }
    };
    const unsub = useAdvisor.persist.onFinishHydration(finish);
    try {
      void Promise.resolve(useAdvisor.persist.rehydrate()).finally(finish);
    } catch {
      finish();
    }
    return unsub;
  }, []);
  return hydrated;
}

const NAV = [
  { href: "/advisor", label: "לוח בקרה", short: "בקרה", Icon: LayoutDashboard, exact: true },
  { href: "/advisor/projects", label: "פרויקטים ומלאי", short: "פרויקטים", Icon: Building2 },
  { href: "/advisor/clients", label: "לקוחות", short: "לקוחות", Icon: Users },
  { href: "/calculator", label: "המחשבון הציבורי", short: "מחשבון", Icon: Calculator },
];

/** Phones and tablets: app-style bottom navigation, always one tap away. */
function BottomNav() {
  const path = usePathname() ?? "";
  return (
    <nav aria-label="ניווט ראשי" className="no-print pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md lg:hidden">
      <ul className="mx-auto grid max-w-[560px] grid-cols-4">
        {NAV.map(({ href, short, Icon, exact }) => {
          const active = exact ? path === href : path.startsWith(href);
          return (
            <li key={href}>
              <a
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[12px] font-semibold ${active ? "text-brand" : "text-ink-2"}`}
              >
                <span className={`flex h-7 w-12 items-center justify-center rounded-full ${active ? "bg-cyan-light" : ""}`}>
                  <Icon aria-hidden className="size-5" />
                </span>
                {short}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname() ?? "";
  return (
    <ul className="flex flex-col gap-1">
      {NAV.map(({ href, label, Icon, exact }) => {
        const active = exact ? path === href : path.startsWith(href);
        return (
          <li key={href}>
            <a
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] font-semibold transition-colors duration-150 ${
                active ? "bg-brand text-white" : "text-ink hover:bg-cyan-light"
              }`}
            >
              <Icon aria-hidden className="size-5 shrink-0" />
              {label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function AdvisorShell({ children }: { children: ReactNode }) {
  const hydrated = useAdvisorHydrated();
  return (
    <div className="min-h-screen">
      <a href="#advisor-main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-[10px] focus:bg-white focus:px-4 focus:py-2 focus:text-brand">
        דילוג לתוכן
      </a>
      <header className="no-print sticky top-0 z-30 border-b border-line/80 bg-surface/90 backdrop-blur-md">
        <div className="flex h-14 items-center justify-between gap-3 px-4 lg:px-6">
          <a href="/advisor" className="flex items-center gap-3" aria-label="סביבת העבודה של היועץ, לוח בקרה">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-mark-blue.png" alt="" width={1534} height={565} className="h-7 w-auto" />
            <span className="text-[15px] font-extrabold text-ink">סביבת עבודה ליועץ</span>
          </a>
          <span className="rounded-full bg-sun-bg px-2.5 py-1 text-[12px] font-bold text-sun-ink">הדגמה</span>
        </div>
        <p className="bg-warning-bg px-4 py-1.5 text-center text-[12.5px] font-semibold leading-snug text-ink lg:px-6">
          סביבת הדגמה: הנתונים נשמרים רק בדפדפן הזה. נתונים סינתטיים בלבד, אין להזין פרטי לקוחות אמיתיים.
        </p>
      </header>
      <div className="flex">
        <aside className="no-print sticky top-[86px] hidden h-[calc(100vh-86px)] w-60 shrink-0 border-e border-line/80 bg-surface/70 p-3 lg:block">
          <nav aria-label="ניווט ראשי">
            <NavList />
          </nav>
        </aside>
        <main id="advisor-main" className="min-w-0 flex-1 px-4 pb-28 pt-5 md:px-6 lg:px-8 lg:pb-10 lg:pt-6">
          <div className="mx-auto max-w-[1400px]">
            {hydrated ? children : <p role="status" className="p-8 text-center text-ink-2">טוען…</p>}
          </div>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}

export function PageHeader({ title, intro, actions, crumbs }: { title: string; intro?: ReactNode; actions?: ReactNode; crumbs?: { href: string; label: string }[] }) {
  return (
    <header className="mb-6">
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="פירורי לחם" className="mb-2 text-[14px] text-ink-2">
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-1.5">
                <a href={c.href} className="font-semibold text-brand hover:underline">
                  {c.label}
                </a>
                <span aria-hidden>‹</span>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-[26px] font-black leading-tight text-ink md:text-[34px]">{title}</h1>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {intro && <div className="mt-2 max-w-[70ch] text-[16px] text-ink-2">{intro}</div>}
    </header>
  );
}

export function Tabs({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname() ?? "";
  return (
    <nav aria-label="לשוניות" className="no-scrollbar -mx-4 mb-5 overflow-x-auto px-4 md:mx-0 md:mb-6 md:px-0">
      <ul className="inline-flex min-w-max gap-1 rounded-full border border-line/80 bg-surface p-1 shadow-soft">
        {items.map((t) => {
          const active = path === t.href;
          return (
            <li key={t.href}>
              <a
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-full px-4 text-[14.5px] font-bold transition-colors duration-150 ${active ? "bg-brand text-white" : "text-ink-2 hover:bg-cyan-light hover:text-brand-deep"}`}
              >
                {t.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded-[18px] border border-dashed border-line bg-surface p-6 text-center text-[15px] text-ink-2">{children}</p>;
}
