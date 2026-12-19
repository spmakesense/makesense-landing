import type { ConstructionCashflowResult } from "@/engine";
import { V } from "../ui";

const period = (from: number, to: number | null, after: boolean) =>
  after ? `מהמסירה, חודש ${from}` : from === to ? `חודש ${from}` : `חודשים ${from} עד ${to}`;

/**
 * The payment schedule during construction under the chart: each period with an unchanged monthly cost,
 * the row from delivery on, and the totals until delivery. Numbers come from the engine (cashflow.periods).
 */
export function CashflowPeriodsTable({
  cf,
  show,
  thClass,
  tdClass,
  tableClass = "",
}: {
  cf: ConstructionCashflowResult;
  show: "both" | "mortgage";
  thClass: string;
  tdClass: string;
  tableClass?: string;
}) {
  const withRent = show === "both" && cf.hasRent;
  const heads = ["תקופה", "משכנתה לחודש", ...(withRent ? ["שכירות לחודש", "סה״כ לחודש"] : []), "סה״כ לתקופה"];
  const construction = cf.periods.filter((p) => !p.afterDelivery);
  const after = cf.periods.find((p) => p.afterDelivery);
  return (
    <table className={`w-full border-collapse ${tableClass}`} data-testid="cashflow-periods">
      <caption className="sr-only">לוח התשלומים בתקופת הבנייה: משכנתה{withRent ? ", שכירות וסה״כ" : ""} לפי תקופה</caption>
      <thead>
        <tr>
          {heads.map((h) => (
            <th key={h} scope="col" className={thClass}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {construction.map((p) => (
          <tr key={p.fromMonth}>
            <th scope="row" className={`${tdClass} whitespace-normal! text-start font-semibold`}>
              {period(p.fromMonth, p.toMonth, false)}
              <span className="block text-[11px] font-normal text-ink-2">
                {p.drawn.isZero() ? "לפני משיכה מהמשכנתה" : <>נמשכו <V v={p.drawn} /></>}
              </span>
            </th>
            <td className={tdClass}><V v={p.mortgage} /></td>
            {withRent && <td className={tdClass}><V v={p.rent} /></td>}
            {withRent && <td className={`${tdClass} font-bold`}><V v={p.total} /></td>}
            <td className={tdClass}><V v={withRent ? p.periodTotal : p.periodMortgage} /></td>
          </tr>
        ))}
        <tr className="bg-cyan-light/60 font-bold" data-testid="cashflow-periods-total">
          <th scope="row" className={`${tdClass} whitespace-normal! text-start`}>סה״כ עד המסירה</th>
          <td className={tdClass}>{withRent ? <V v={cf.summary.mortgageUntilDelivery} /> : null}</td>
          {withRent && <td className={tdClass}><V v={cf.summary.rentUntilDelivery} /></td>}
          {withRent && <td className={tdClass} />}
          <td className={tdClass}><V v={withRent ? cf.totalUntilDelivery : cf.summary.mortgageUntilDelivery} /></td>
        </tr>
        {after && (
          <tr>
            <th scope="row" className={`${tdClass} whitespace-normal! text-start font-semibold`}>
              {period(after.fromMonth, null, true)}
              <span className="block text-[11px] font-normal text-ink-2">
                משכנתה מלאה <V v={after.drawn} />
              </span>
            </th>
            <td className={tdClass}><V v={after.mortgage} /></td>
            {withRent && <td className={tdClass}>—</td>}
            {withRent && <td className={`${tdClass} font-bold`}><V v={after.total} /></td>}
            <td className={`${tdClass} text-ink-2`}>כל חודש</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
