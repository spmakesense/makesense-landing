"use client";

import { useId } from "react";
import { InfoTip, NumInput } from "../ui";
import { FIELD_HELP } from "@/content/fieldHelp";

/**
 * A phone-first list of money inputs: one row per item, the label (and a short hint) on the right and a
 * compact input on the left, so a long list fits a 390px screen without two-column squeezing.
 */
export interface ExpenseItem {
  key: string;
  label: string;
  hint?: string;
  value: string;
  unit?: string;
  /** What to enter. Defaults to FIELD_HELP[label]. */
  info?: string;
}

function Row({ item, onChange }: { item: ExpenseItem; onChange: (key: string, v: string) => void }) {
  const id = useId();
  const hintId = item.hint ? `${id}-hint` : undefined;
  return (
    <li className="flex items-center gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5">
          <label htmlFor={id} className="text-[15px] font-semibold leading-snug text-ink">
            {item.label}
          </label>
          {(item.info ?? FIELD_HELP[item.label]) && <InfoTip text={item.info ?? FIELD_HELP[item.label]} label={item.label} />}
        </div>
        {item.hint && (
          <p id={hintId} className="text-[12.5px] leading-snug text-ink-2">
            {item.hint}
          </p>
        )}
      </div>
      <div className="w-[46%] max-w-[190px] shrink-0">
        <NumInput id={id} describedBy={hintId} unit={item.unit ?? "₪"} value={item.value} onChange={(v) => onChange(item.key, v)} />
      </div>
    </li>
  );
}

export function ExpenseList({
  items,
  onChange,
  title,
  testId,
}: {
  items: ExpenseItem[];
  onChange: (key: string, v: string) => void;
  title?: string;
  testId?: string;
}) {
  return (
    <div data-testid={testId}>
      {title && <h4 className="mb-1 text-[14px] font-bold text-teal">{title}</h4>}
      <ul className="divide-y divide-line">
        {items.map((it) => (
          <Row key={it.key} item={it} onChange={onChange} />
        ))}
      </ul>
    </div>
  );
}
