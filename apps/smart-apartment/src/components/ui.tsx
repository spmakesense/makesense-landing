"use client";

import { AlertTriangle, CheckCircle2, ChevronDown, Info, XCircle } from "lucide-react";
import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Dec } from "@/engine";
import { fmtILS, fmtNum, fmtPct, fmtRatio, fmtSqm, MISSING } from "@/lib/format";
import { FIELD_HELP } from "@/content/fieldHelp";

/* ───────────── Form controls ───────────── */

/**
 * An "i" button that opens a short explanation of what to enter. The explanation opens in place under
 * the label (no floating layer), so it never runs off a narrow screen. Escape or a second tap closes it.
 */
export function InfoTip({ text, label }: { text: ReactNode; label: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <button
        type="button"
        aria-label="מה להזין בשדה"
        title={`מה להזין: ${label}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
        data-testid="info-tip"
        className={`no-print -my-1 inline-flex size-7 shrink-0 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-turquoise ${open ? "bg-brand text-white" : "text-brand hover:bg-cyan-light"}`}
      >
        <Info aria-hidden className="size-[17px]" />
      </button>
      <span
        id={id}
        role="note"
        hidden={!open}
        className="order-last basis-full rounded-[10px] border border-brand/20 bg-cyan-light px-3 py-2 text-[13.5px] font-normal leading-snug text-ink"
      >
        {text}
      </span>
    </>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
  className = "",
  info,
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: string | null;
  children: (ids: { id: string; describedBy?: string }) => ReactNode;
  htmlFor?: string;
  className?: string;
  /** What to enter. Defaults to FIELD_HELP[label]; false hides the "i" button. */
  info?: ReactNode | false;
}) {
  const auto = useId();
  const id = htmlFor ?? auto;
  const hintId = hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-err` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(" ") || undefined;
  const help = info === false ? null : (info ?? (typeof label === "string" ? FIELD_HELP[label] : undefined));
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5">
        <label htmlFor={id} className="text-[15px] font-semibold text-ink">
          {label}
        </label>
        {help && <InfoTip text={help} label={typeof label === "string" ? label : "שדה"} />}
      </div>
      {children({ id, describedBy })}
      {hint && (
        <p id={hintId} className="text-[13px] leading-snug text-ink-2">
          {hint}
        </p>
      )}
      {error && (
        <p id={errId} className="flex items-start gap-1 text-[13px] font-medium text-negative">
          <XCircle aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

const controlBase =
  "ui-input h-11 w-full rounded-[10px] border bg-surface px-3 text-[16px] text-ink transition-colors duration-150 " +
  "placeholder:text-ink-2/60 hover:border-ink-2/50 focus:border-brand focus:outline-none focus-visible:outline-3 focus-visible:outline-turquoise " +
  "disabled:cursor-not-allowed disabled:bg-page disabled:text-ink-2";

function groupDigits(raw: string): string {
  if (!/^-?\d+(\.\d+)?$/.test(raw)) return raw;
  const [i, f] = raw.split(".");
  const g = i!.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return f !== undefined ? `${g}.${f}` : g;
}

export function NumInput({
  id,
  value,
  onChange,
  unit,
  describedBy,
  invalid,
  placeholder,
  integer,
  ariaLabel,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  unit?: string;
  describedBy?: string;
  invalid?: boolean;
  placeholder?: string;
  integer?: boolean;
  ariaLabel?: string;
}) {
  // The value is shown grouped ("600,000") both while focused and not, so focusing never rewrites the text
  // (rewriting it on focus dropped a select-all, and new digits were appended to the old value).
  // After each edit the caret is restored by counting the significant characters before it.
  const shown = groupDigits(value);
  const ref = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const n = pendingCaret.current;
    pendingCaret.current = null;
    if (!el || n === null || document.activeElement !== el) return;
    let pos = 0;
    let seen = 0;
    while (pos < shown.length && seen < n) {
      if (/[\d.\-]/.test(shown[pos]!)) seen += 1;
      pos += 1;
    }
    el.setSelectionRange(pos, pos);
  }, [shown]);
  return (
    <div className="relative">
      <input
        ref={ref}
        id={id}
        type="text"
        inputMode={integer ? "numeric" : "decimal"}
        autoComplete="off"
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        placeholder={placeholder}
        value={shown}
        onChange={(e) => {
          const raw = e.target.value;
          const caret = e.target.selectionStart ?? raw.length;
          pendingCaret.current = raw.slice(0, caret).replace(/[^\d.\-]/g, "").length;
          const cleaned = raw.replace(/[,\s₪%]/g, "").replace(/[^\d.\-]/g, "");
          onChange(cleaned);
        }}
        className={`${controlBase} tabular ${unit ? "pl-14" : ""} ${invalid ? "border-negative" : "border-line"}`}
      />
      {unit && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 flex w-12 items-center justify-center border-r border-line text-[14px] text-ink-2"
        >
          {unit}
        </span>
      )}
    </div>
  );
}

export function TextInput({
  id,
  value,
  onChange,
  describedBy,
  placeholder,
  type = "text",
  autoComplete,
  invalid,
  required,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  describedBy?: string;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  invalid?: boolean;
  required?: boolean;
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      required={required}
      autoComplete={autoComplete}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`${controlBase} ${invalid ? "border-negative" : "border-line"}`}
    />
  );
}

export function Select<T extends string>({
  id,
  value,
  onChange,
  options,
  describedBy,
  ariaLabel,
}: {
  id?: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  describedBy?: string;
  ariaLabel?: string;
}) {
  return (
    <select
      id={id}
      value={value}
      aria-label={ariaLabel}
      aria-describedby={describedBy}
      onChange={(e) => onChange(e.target.value as T)}
      className={`${controlBase} border-line appearance-none bg-[length:16px] bg-[left_12px_center] bg-no-repeat pl-9`}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23526273' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Checkbox({
  checked,
  onChange,
  children,
  id,
  describedBy,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
  id?: string;
  describedBy?: string;
}) {
  const auto = useId();
  const cid = id ?? auto;
  return (
    <label htmlFor={cid} className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-[15px] leading-snug">
      <input
        id={cid}
        type="checkbox"
        checked={checked}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-5 shrink-0 cursor-pointer accent-brand"
      />
      <span>{children}</span>
    </label>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  className = "",
  href,
  ariaLabel,
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "onDark";
  type?: "button" | "submit";
  className?: string;
  href?: string;
  ariaLabel?: string;
  disabled?: boolean;
}) {
  const styles = {
    primary: "bg-brand text-white hover:bg-brand-deep active:bg-brand-deep",
    secondary: "border border-brand/40 bg-surface text-brand hover:border-brand hover:bg-cyan-light",
    ghost: "text-brand hover:bg-cyan-light",
    onDark: "bg-white text-brand-deep hover:bg-cyan-light",
  }[variant];
  const cls = `ui-btn ui-btn-${variant} inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] px-5 text-[16px] font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`;
  if (href)
    return (
      <a href={href} className={cls} aria-label={ariaLabel}>
        {children}
      </a>
    );
  return (
    <button type={type} onClick={onClick} className={cls} aria-label={ariaLabel} disabled={disabled}>
      {children}
    </button>
  );
}

/* ───────────── Values ───────────── */

type ValueKind = "ils" | "pct" | "ratio" | "sqm" | "num";

export function V({ v, kind = "ils", digits }: { v: Dec | null | undefined; kind?: ValueKind; digits?: number }) {
  const text =
    kind === "ils"
      ? fmtILS(v)
      : kind === "pct"
        ? fmtPct(v, digits ?? 2)
        : kind === "ratio"
          ? fmtRatio(v, digits ?? 1)
          : kind === "sqm"
            ? fmtSqm(v)
            : fmtNum(v, digits ?? 2);
  if (text === MISSING)
    return (
      <span className="text-ink-2" title="אין מספיק נתונים לחישוב">
        <span aria-hidden>{MISSING}</span>
        <span className="sr-only">אין מספיק נתונים</span>
      </span>
    );
  return (
    <span className="num" dir="rtl">
      {text}
    </span>
  );
}

/* ───────────── Notes & status ───────────── */

const noteStyles = {
  info: { cls: "border-brand/25 bg-cyan-light/60 text-ink", Icon: Info, icon: "text-brand" },
  warning: { cls: "border-warning/30 bg-warning-bg text-ink", Icon: AlertTriangle, icon: "text-warning" },
  negative: { cls: "border-negative/30 bg-negative-bg text-ink", Icon: XCircle, icon: "text-negative" },
  positive: { cls: "border-positive/30 bg-positive-bg text-ink", Icon: CheckCircle2, icon: "text-positive" },
} as const;

export function Note({
  tone = "info",
  title,
  children,
  className = "",
}: {
  tone?: keyof typeof noteStyles;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const s = noteStyles[tone];
  return (
    <div className={`ui-note flex gap-3 rounded-[10px] border p-3.5 text-[15px] leading-relaxed ${s.cls} ${className}`}>
      <s.Icon aria-hidden className={`mt-0.5 size-5 shrink-0 ${s.icon}`} />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  );
}

export function StatusTag({ tone, children }: { tone: "positive" | "warning" | "negative" | "neutral"; children: ReactNode }) {
  const map = {
    positive: ["text-positive", CheckCircle2],
    warning: ["text-warning", AlertTriangle],
    negative: ["text-negative", XCircle],
    neutral: ["text-ink-2", Info],
  } as const;
  const [cls, Icon] = map[tone];
  return (
    <span className={`inline-flex items-center gap-1 text-[13px] font-semibold ${cls}`}>
      <Icon aria-hidden className="size-4" />
      {children}
    </span>
  );
}

/* ───────────── Layout ───────────── */

/** Which part of the calculator page a chapter belongs to ("1" or "2"); null outside the two-part page. */
export const ChapterPart = createContext<string | null>(null);

export function Chapter({
  id,
  number,
  title,
  intro,
  children,
}: {
  id: string;
  number: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  const partNo = useContext(ChapterPart);
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 py-10 md:py-16 lg:scroll-mt-28">
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        {/* A centred step heading: copper eyebrow, a large gradient numeral and a heavy title. */}
        <header className="mx-auto mb-7 flex max-w-[760px] flex-col items-center text-center md:mb-11">
          <span aria-hidden className="grad-num tabular text-[52px] font-black leading-none text-brand md:text-[76px]">{number}</span>
          <p className="eyebrow mt-2 text-[13px] font-semibold tracking-wide text-ink-2 md:text-[14px]">{partNo ? `חלק ${partNo} · שלב ${Number(number)}` : `שלב ${Number(number)} · עם שיראל`}</p>
          <h2 id={`${id}-title`} className="mt-2 text-[28px] font-extrabold leading-[1.12] text-brand-deep md:text-[42px]">
            {title}
          </h2>
          {intro && <div className="mt-3 max-w-[60ch] text-[16px] leading-relaxed text-ink-2 md:text-[18px]">{intro}</div>}
        </header>
        {children}
      </div>
    </section>
  );
}

export function Panel({ children, className = "", title, as = "div" }: { children: ReactNode; className?: string; title?: ReactNode; as?: "div" | "section" }) {
  const Tag = as;
  return (
    <Tag className={`ui-panel rounded-[14px] border border-line/80 bg-surface p-4 shadow-soft sm:p-5 md:p-6 ${className}`}>
      {title && <h3 className="mb-4 text-[19px] font-extrabold text-ink md:text-[20px]">{title}</h3>}
      {children}
    </Tag>
  );
}

export function TableScroll({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="ui-table relative overflow-x-auto rounded-[12px] border border-line bg-surface shadow-soft focus-visible:outline-3"
    >
      {children}
    </div>
  );
}

/**
 * Collapsible block (native <details>). Starts closed unless `defaultOpen`.
 * Used for secondary analysis (sensitivity, scenarios) so the page stays short on a phone.
 */
export function Collapsible({
  title,
  meta,
  children,
  defaultOpen = false,
  className = "",
  testId,
}: {
  title: ReactNode;
  meta?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  testId?: string;
}) {
  return (
    <details open={defaultOpen} data-testid={testId} className={`ui-panel group rounded-[14px] border border-line/80 bg-surface shadow-soft ${className}`}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 md:px-5 [&::-webkit-details-marker]:hidden">
        <ChevronDown aria-hidden className="size-5 shrink-0 text-brand transition-transform duration-150 group-open:rotate-180" />
        <span className="text-[17px] font-extrabold leading-tight text-ink md:text-[19px]">{title}</span>
        {meta && <span className="ms-auto text-[13px] font-medium text-ink-2 group-open:hidden">{meta}</span>}
      </summary>
      <div className="border-t border-line p-4 md:p-5">{children}</div>
    </details>
  );
}

/**
 * A table row shown as a card on narrow screens: the row header becomes the card title and each
 * column becomes a label/value line. The full table is shown from the breakpoint the caller chooses.
 */
export function RecordCard({
  title,
  headline,
  headlineLabel,
  fields,
  more,
  moreLabel = "פירוט מלא",
  children,
  highlight,
  level = 3,
}: {
  level?: 3 | 4;
  title: ReactNode;
  headline?: ReactNode;
  headlineLabel?: string;
  fields: [ReactNode, ReactNode][];
  more?: [ReactNode, ReactNode][];
  moreLabel?: string;
  children?: ReactNode;
  highlight?: boolean;
}) {
  const Heading = level === 4 ? "h4" : "h3";
  return (
    <li className={`rounded-[12px] border bg-surface p-4 shadow-soft ${highlight ? "border-brand" : "border-line"}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <Heading className="text-[17px] font-extrabold text-brand-deep">{title}</Heading>
        {headline !== undefined && (
          <p className="text-end">
            {headlineLabel && <span className="block text-[12px] text-ink-2">{headlineLabel}</span>}
            <span className="text-[20px] font-black text-ink">{headline}</span>
          </p>
        )}
      </div>
      {children}
      <dl className="mt-3 flex flex-col text-[14px]">
        {fields.map(([k, v], i) => (
          <div key={i} className="flex items-baseline justify-between gap-3 border-t border-line/70 py-2">
            <dt className="text-ink-2">{k}</dt>
            <dd className="text-end font-bold tabular">{v}</dd>
          </div>
        ))}
      </dl>
      {more && more.length > 0 && (
        <details className="group mt-1">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-[14px] font-bold text-brand [&::-webkit-details-marker]:hidden">
            <ChevronDown aria-hidden className="size-4 transition-transform duration-150 group-open:rotate-180" />
            {moreLabel}
          </summary>
          <dl className="flex flex-col text-[14px]">
            {more.map(([k, v], i) => (
              <div key={i} className="flex items-baseline justify-between gap-3 border-t border-line/70 py-2">
                <dt className="text-ink-2">{k}</dt>
                <dd className="text-end font-bold tabular">{v}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </li>
  );
}

export function TextArea({
  id,
  value,
  onChange,
  describedBy,
  placeholder,
  maxLength,
  rows = 6,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  describedBy?: string;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
}) {
  return (
    <textarea
      id={id}
      value={value}
      rows={rows}
      maxLength={maxLength}
      aria-describedby={describedBy}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="ui-input w-full resize-y rounded-[10px] border border-line bg-surface px-3 py-2.5 text-[16px] leading-relaxed text-ink placeholder:text-ink-2/60 hover:border-ink-2/50 focus:border-brand focus:outline-none focus-visible:outline-3 focus-visible:outline-turquoise"
    />
  );
}

export const th = "sticky top-0 bg-page px-3 py-2.5 text-start text-[13px] font-bold text-ink-2 whitespace-nowrap";
export const td = "border-t border-line px-3 py-2.5 text-[14px] whitespace-nowrap tabular";

/** Geometric blue/turquoise band (provisional interpretation of the guide's footer treatment). */
export function GeometricBand({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1440 64" preserveAspectRatio="none" className={`block h-10 w-full md:h-16 ${className}`}>
      <rect width="1440" height="64" fill="#00377d" />
      <polygon points="0,64 0,24 360,64" fill="#20afc2" />
      <polygon points="300,64 760,0 980,0 560,64" fill="#004aad" />
      <polygon points="900,64 1180,22 1440,22 1440,64" fill="#20afc2" />
      <polygon points="1060,0 1440,0 1440,14 1110,14" fill="#ddf3f7" opacity="0.9" />
    </svg>
  );
}

/* ───────────── Range ("bar") input ───────────── */

/**
 * A slider in fixed steps (e.g. 500 ₪) with − / + buttons and the exact value typed in a box.
 * "" means not entered: the value reads "לא הוזן" and the slider rests at the start until it is moved.
 */
export function RangeField({
  id,
  label,
  value,
  onChange,
  min = 0,
  max,
  step,
  unit = "₪",
  hint,
  testId,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  min?: number;
  max: number;
  step: number;
  unit?: string;
  hint?: ReactNode;
  testId?: string;
}) {
  const n = value.trim() === "" ? null : Number(value);
  const shown = n === null || Number.isNaN(n) ? min : Math.min(Math.max(n, min), max);
  const fmt = (v: number) => `${v.toLocaleString("he-IL")} ${unit}`;
  const bump = (dir: 1 | -1) => onChange(String(Math.min(Math.max((n ?? min) + dir * step, min), max)));
  return (
    <div className="flex flex-col gap-2" data-testid={testId}>
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
        <label htmlFor={id} className="text-[15px] font-semibold text-ink">
          {label}
        </label>
        {FIELD_HELP[label] && <InfoTip text={FIELD_HELP[label]} label={label} />}
        <span className="grad-num ms-auto tabular text-[26px] font-black leading-none text-brand-deep md:text-[30px]" aria-hidden>
          {n === null ? <span className="text-[16px] font-semibold text-ink-2">לא הוזן</span> : fmt(n)}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => bump(-1)}
          aria-label={`הפחתת ${step.toLocaleString("he-IL")} ${unit}`}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-[22px] font-bold text-brand hover:border-brand"
        >
          −
        </button>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={shown}
          aria-valuetext={n === null ? "לא הוזן" : fmt(n)}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 min-w-0 flex-1 cursor-pointer accent-[var(--color-brand)]"
        />
        <button
          type="button"
          onClick={() => bump(1)}
          aria-label={`הוספת ${step.toLocaleString("he-IL")} ${unit}`}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-[22px] font-bold text-brand hover:border-brand"
        >
          +
        </button>
      </div>
      <div className="flex items-center justify-between gap-3 text-[13px] text-ink-2">
        <span>{hint}</span>
        <span className="w-[150px] shrink-0">
          <NumInput value={value} onChange={onChange} unit={unit} integer ariaLabel={`${label}: סכום מדויק`} />
        </span>
      </div>
    </div>
  );
}

/** Large clickable answer cards for a questionnaire step (radio group). */
export function ChoiceCards<T extends string>({
  name,
  legend,
  value,
  options,
  onChoose,
  columns = 2,
}: {
  name: string;
  legend: string;
  value: T | null;
  options: { value: T; label: string; sub?: string }[];
  onChoose: (v: T) => void;
  columns?: 1 | 2 | 3 | 4;
}) {
  const cols = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "grid-cols-2 sm:grid-cols-4" }[columns];
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className={`grid gap-3 ${cols}`}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label
              key={o.value}
              className={`flex min-h-16 cursor-pointer flex-col justify-center rounded-[18px] border-2 px-5 py-3 text-start transition-colors duration-150 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-turquoise ${
                on ? "border-brand bg-brand text-white shadow-raised" : "border-line bg-surface text-ink hover:border-brand"
              }`}
            >
              <input
                type="radio"
                name={name}
                className="sr-only"
                checked={on}
                onChange={() => onChoose(o.value)}
                onClick={() => on && onChoose(o.value)}
              />
              <span className="text-[17px] font-extrabold leading-tight">{o.label}</span>
              {o.sub && <span className={`mt-0.5 text-[14px] ${on ? "text-white/80" : "text-ink-2"}`}>{o.sub}</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
