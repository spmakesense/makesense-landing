"use client";

import { FINANCING_VERIFICATION_MESSAGE, PAYMENT_CAP_DEFAULT_PERCENT, PAYMENT_CAP_MAX_PERCENT } from "@/engine";
import { useCalculator } from "@/lib/calculator/store";
import { Field, Note, NumInput, RangeField, V } from "../ui";
import { issueFor, useDerived } from "./useDerived";

/**
 * Income and obligations as sliders in 500 ₪ steps, the repayment cap (35% of disposable income by default,
 * 40% at most), and below them the maximum mortgage and the income needed for the mortgage the household wants.
 * All numbers come from the engine (incomeCapacity via useDerived).
 */
export function IncomeCapacityPanel({ idPrefix = "cap" }: { idPrefix?: string }) {
  const f = useCalculator((s) => s.finance);
  const set = useCalculator((s) => s.setFinance);
  const derived = useDerived();
  const inc = derived.income;
  const capError = issueFor(inc.issues, "paymentCapRatio");
  const shortfall = inc.incomeShortfall;

  return (
    <div className="flex flex-col gap-6" data-testid="income-capacity">
      <RangeField
        id={`${idPrefix}-income`}
        label="הכנסה חודשית נטו של משק הבית"
        value={f.monthlyNetIncome}
        onChange={(v) => set("monthlyNetIncome", v)}
        max={60000}
        step={500}
        hint="כל ההכנסות נטו, של שני בני הזוג יחד"
        testId="income-slider"
      />
      <RangeField
        id={`${idPrefix}-obligations`}
        label="התחייבויות חודשיות קיימות"
        value={f.existingObligations}
        onChange={(v) => set("existingObligations", v)}
        max={20000}
        step={500}
        hint="הלוואות, ליסינג, מזונות וכדומה"
        testId="obligations-slider"
      />
      <Field
        label="תקרת החזר מההכנסה הפנויה"
        htmlFor={`${idPrefix}-cap`}
        hint={`ברירת המחדל ${PAYMENT_CAP_DEFAULT_PERCENT}%. אפשר להגיע עד ${PAYMENT_CAP_MAX_PERCENT}%, וזו התקרה.`}
        error={capError}
        className="max-w-[260px]"
      >
        {({ id, describedBy }) => (
          <NumInput id={id} describedBy={describedBy} unit="%" value={f.paymentCapPercent ?? ""} onChange={(v) => set("paymentCapPercent", v)} invalid={!!capError} />
        )}
      </Field>

      <div className="rounded-[24px] bg-brand-deep p-5 text-white md:p-6" aria-live="polite">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[14px]">
          <div>
            <dt className="text-white/70">הכנסה פנויה</dt>
            <dd className="text-[18px] font-bold"><V v={inc.disposableIncome} /></dd>
          </div>
          <div>
            <dt className="text-white/70">החזר חודשי מרבי</dt>
            <dd className="text-[18px] font-bold"><V v={inc.maxMonthlyPayment} /></dd>
          </div>
        </dl>
        <p className="mt-4 text-[14px] text-sky">משכנתה מרבית לפי ההכנסה</p>
        <p className="tabular text-[38px] font-black leading-none md:text-[46px]" data-testid="max-mortgage-by-income">
          <V v={inc.maxMortgage} />
        </p>
        <p className="mt-1 text-[13px] text-white/70">
          לפי ריבית {f.ratePercent || "—"}% ל-{f.years || "—"} שנה. בנק יבדוק גם את ההון העצמי ואת מדרגות המימון.
        </p>
      </div>

      <div className="rounded-[24px] border-t-4 border-turquoise bg-cyan-light p-5 md:p-6" data-testid="required-income">
        <p className="text-[15px] font-bold text-brand-deep">כמה הכנסה צריך למשכנתה שאתם מבקשים?</p>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-[14px]">
          <div>
            <dt className="text-ink-2">{derived.mortgageOverridden ? "המשכנתה שהזנתם" : "המשכנתה הנדרשת לדירה שנבחרה"}</dt>
            <dd className="text-[18px] font-bold"><V v={inc.targetMortgage} /></dd>
          </div>
          <div>
            <dt className="text-ink-2">החזר חודשי</dt>
            <dd className="text-[18px] font-bold"><V v={inc.targetMonthlyPayment} /></dd>
          </div>
        </dl>
        <p className="mt-4 text-[14px] text-ink-2">הכנסה חודשית נטו נדרשת</p>
        <p className="grad-num tabular text-[34px] font-black leading-none text-brand-deep md:text-[40px]" data-testid="required-income-value">
          <V v={inc.requiredIncome} />
        </p>
        {shortfall && shortfall.gt(0) ? (
          <Note tone="warning" className="mt-4" title={<>חסרים <V v={shortfall} /> בהכנסה החודשית</>}>
            כדי לקחת את המשכנתה הזו בתקרת ההחזר שבחרתם. אפשר להגדיל הון עצמי, להאריך את התקופה או לבחור דירה קטנה יותר.
          </Note>
        ) : shortfall ? (
          <Note tone="positive" className="mt-4">ההכנסה שהזנתם מספיקה למשכנתה הזו בתקרת ההחזר שבחרתם.</Note>
        ) : null}
        <p className="mt-3 text-[12.5px] text-ink-2">{FINANCING_VERIFICATION_MESSAGE}</p>
      </div>
    </div>
  );
}
