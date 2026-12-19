# CALCULATIONS.md

> Purchase costs (`acquisitionExpenses`) = sum of the entered categories (`src/engine/acquisition`). An empty
> category is not counted; if no category is entered the total is missing (null), never 0. A negative or
> non-numeric item is left out and flagged.

Engine version `1.0.0` (`ENGINE_VERSION`, `src/engine/types.ts`). All arithmetic uses decimal.js
(precision 40, ROUND_HALF_UP). Results are rounded to whole shekels **only for display**.

Every engine function returns:
- `status`: `complete`, `incomplete` (a required input is missing, or a rule is not defined) or `invalid` (the input is out of range).
- `issues`: Hebrew messages, each linked to a `field`.
- `steps`: a Hebrew explanation of each formula and its value.

A missing input is `null` and is never treated as 0.

## 1. VAT (`vat.ts`)
- `vatRate` is a fraction. The default is `0.18` (`PROVISIONAL_VAT_RATE`), which is **unverified**.
  The user can edit it, and the UI says to verify it against the tender.
- `gross = net × (1 + vatRate)` and `net = gross ÷ (1 + vatRate)`.
- `toGrossPrice(price, vatStatus)`:
  - `includes` → returned unchanged.
  - `excludes` → multiplied once.
  - `unknown` → `null`, with a `vat_status_unknown` error that requires verification.
- Prices per sqm are entered excluding VAT and converted once.

## 2. Price Target 3.0 reference rule (`pricing/priceTarget.ts`, `pricing/rules.ts`)
Rule `price-target-3.0-reference` v`1.0.0-reference` is **unverified against tender documents**.
```
W (weighted area) = main + min(balcony, 30)·0.3 + storage·0.4 + parking·2
baseG     = basePricePerSqm(net)    × (1 + vat)
updG      = updatedPricePerSqm(net) × (1 + vat)
base      = W · baseG
updated   = W · updG
discounted= updated · (1 − d)          d = 0.25 (reference)
capped    = updated − cap              cap: form default 600,000 (editable); rule reference 500,000
final     = min(base, max(discounted, capped))
```
- The calculator form pre-fills the cap with **600,000 ₪** (advisor instruction). An empty cap or discount rate is reported as
  missing ("יש להזין תקרת הנחה."), never silently replaced. The rule reference values apply only when the caller omits the field.
- `bindingConstraint` is `basePrice`, `discountRate` or `discountCap`. A Hebrew explanation is shown.
- Garden area > 0 with no verified coefficient → **incomplete**.
- Balcony > 30 sqm with no verified excess rule → **incomplete**. The excess is never silently ignored.
- Parking also supports a `fixedPrice` method, with its own VAT flag.
- Other programs (דירה בהנחה, מחיר למשתכן, מחיר מופחת) have no calculated rule. The user enters an official price.

### Acceptance examples (unit-tested)
| | base/sqm net | updated/sqm net | main | balcony | storage | parking | W | final | binding |
|---|---|---|---|---|---|---|---|---|---|
| A | 14,664 | 17,252 | 100 | 12 | 6 | 1 | 108 | **1,698,595** (1,698,594.88) | discount cap |
| B | 21,176 | 29,422 | (same areas as A) | | | | 108 | **2,287,008** | base price |

Example A is also tested with gross per-sqm prices, with net prices derived as gross ÷ 1.18 without rounding, and end-to-end through the UI.

## 3. Price sources (`pricing/priceSources.ts`)
- Automatic priority: contract > advisor-confirmed > official G4 > calculated.
- A source with unknown VAT status is skipped. Its issue is still reported.
- An official, advisor or contract price is **never** discounted again, and is grossed up at most once.
- Market estimate and appraisal are rejected as purchase prices.
- `comparePrices(est, official)`: difference = official − estimated, ratio = difference ÷ official, significant if |ratio| > 1%.

## 4. Mortgage (`mortgage/amortization.ts`)
Spitzer: `pmt = P·r / (1 − (1+r)^−n)`, where `r` is the annual rate ÷ 12 and `n` is years × 12. At zero interest, `pmt = P/n`.
- Inverse (mode D): `P = pmt·(1 − (1+r)^−n) / r`.
- Validation: annual rate 0–25%, term an integer from 1 to 40 years.
- Illustrative rates 3.5–6% in 0.5% steps. Terms 15/20/25/30.
- Reference: 1,000,000 at 5% over 30 years = 5,368.22 per month.

## 5. Funding plan (`mortgage/fundingPlan.ts`)
```
availableEquityForPurchase = max(0, equity − acquisitionExpenses − reserve)
fundingGap                 = max(0, acquisitionExpenses + reserve − equity)
eligibleGrant              = Σ verified grants (deduplicated by id)
requiredMortgage           = max(0, price − availableEquityForPurchase − eligibleGrant)
surplusEquity              = max(0, availableEquityForPurchase + eligibleGrant − price)
loanToPrice                = requiredMortgage ÷ price
requiredEquity  (if ratio) = price × (1 − ratio)
equityShortfall (if ratio) = max(0, requiredEquity − availableEquityForPurchase − eligibleGrant)
paymentToIncome            = pmt ÷ net income
maxAffordableMortgage      = inverse(maxMonthlyPayment − existing obligations)
maxAffordablePrice         = min(maxMortgage + avail + grant, (avail + grant) ÷ (1 − ratio))
```
- "איזו דירה אפשר לקנות?" (`withinMaxPrice`, `derive.ts`): price used for analysis ≤ `maxAffordablePrice`.
  `null` when either value is missing. Shown as "בטווח המחיר המשוער" / "מעל המחיר המשוער": an estimate, not an approval.
- Unverified grants are listed as excluded and never deducted.
- Future equity is shown separately and never counted.
- The financing ratio (default 75%) is an **illustrative assumption**, not a regulatory rule.
- `financingVerification` is always `requires_verification`.
- Not included in repayments: life and building insurance, file-opening fees, appraisal, construction-index linkage, variable-rate tracks, payments during construction, legal fees and purchase tax.

## 6. Rental (`rental/rental.ts`)
Expenses are annual. A missing optional expense goes to `excludedCosts` and is shown as "לא כולל", never as 0.
```
grossAnnualRent      = rent × 12
effectiveAnnualRent  = rent × (12 − vacantMonths)
NOI                  = effectiveAnnualRent − annual opex
grossYield           = grossAnnualRent ÷ price
netYieldBeforeFin.   = NOI ÷ (price + acquisition + renovation + furnishing)
annualCashFlow       = NOI − 12 × mortgage payment
breakEvenRent        = (12 × payment + opex) ÷ (12 − vacantMonths)
cashOnCash           = annualCashFlow ÷ cash invested   (only if invested > 0)
```
- More than 12 vacant months → invalid. Exactly 12 → no break-even rent.
- Downside scenarios (computed in `derive.ts`): rent −10%, payment +10%, +1 vacant month, maintenance +25%.

## 7. Suitability (`suitability/suitability.ts`)
Per apartment, from its funding plan:
- `insufficient_data`: no price, no payment, or no maximum payment.
- `not_suitable`: payment > maximum, or a funding gap, or an equity shortfall under the illustrative financing ratio.
- `stretch`: payment > desired payment but ≤ maximum.
- `suitable`: otherwise. Hebrew reasons are returned. Always an estimate; financing needs bank/advisor verification.

## 8. Ranking (`ranking/ranking.ts`)
Hard requirements filter first (rooms, max price, floor range via `parseFloor` ("קרקע"/"0+1" → 0), main area,
parking, excluded buildings). Missing data fails a requirement as "חסר נתון לבדיקה" (never treated as 0).
Score 0–100 over passing units only: min-max normalisation per criterion (price and payment lower-is-better,
area and floor higher-is-better), weighted by 0–5 weights. A missing value drops that criterion for the unit
and lowers `coverage`. Ties break by id (deterministic).

## 9. Construction payment schedule (`schedule/schedule.ts`)
`amount = price × percent`. Equity is used first, then the mortgage; cumulative totals per row. Issues:
percentages not summing to 100, missing percent, missing equity (warning), no milestones. Linkage to the
construction-input index is not included; percentages and dates come from the contract.

## 10. Selection simulator (`selection/selection.ts`)
`stillBeforeYou = position − 1 − already chosen`. Worst case: every earlier chooser takes a unit from the
shortlist. Next choice = first shortlist unit not marked taken. Risk: comfortable if available > 2 × before,
tight if available > before, insufficient otherwise, unknown without a position. No prediction of others' choices.

## 11. Contractor payment schedule with index linkage (`schedule/contractor.ts`)
Public calculator, selected apartment (3/4/5/6 rooms). Fixed typical schedule: 7% at signing (month 0),
13% within 45 days (month 1.5), five payments of 14% and a final 10% evenly spaced to delivery
(`month_k = T × k / 6`, k = 1..6, T = months to delivery, 3–120).
- `amount = price × percent`. Equity available for the purchase pays first, then the mortgage.
- The first 20% is not linked (indexation 0). Every later payment is linked on 50% of its amount:
  `indexation = amount × 0.5 × ((1 + r)^(month / 12) − 1)`, r = estimated annual construction-input index (−50%..50%).
- Indexation is an estimate added on top of the price; it is not part of the calculated mortgage.
- Missing rate or months → indexation `null` with a warning; missing price → error; out-of-range → invalid.

## 12. Rent + mortgage during construction (`schedule/cashflow.ts`)
Selected apartment. Inputs: current monthly rent (optional), mortgage amount (optional override of the calculated
required mortgage; equity then pays `price − mortgage` first), repayment mode, rate and term from the financial frame.
- Each contractor payment funded by the mortgage is a tranche drawn at its month m; repayment starts in month floor(m)+1.
- "full": each tranche is a Spitzer loan over the full term. "interest": interest only (amount × r/12) until delivery,
  then one Spitzer loan on the whole drawn amount.
- Rent is paid every month before delivery T and stops at delivery. Chart: month 0 to T+12, rent+mortgage and mortgage alone.
- Summary: peak monthly cost before delivery, months with both rent and mortgage, payment after delivery, totals until delivery.
- Missing rent → mortgage only with a warning. Indexation and insurance are not included.

**Periods (0.12.0).** `periods` groups the construction months with an unchanged monthly cost (rent, mortgage, total, and
`periodTotal` = monthly total × months), then one row from delivery on. `totalUntilDelivery` = Σ (rent + mortgage) for
months < T. The table under the chart and in the report shows these rows and the totals until delivery.

## 13. Minimum equity by price tier (`mortgage/equityRule.ts`)
Supplied by the advisor (2026-12-19), `verificationStatus: "advisor_provided"`. It replaces the single financing ratio
when the visitor keeps "מדרגות לזוכי הגרלה" (the default); a single ratio can still be chosen.

| Purchase price (incl. VAT) | Required equity | Maximum mortgage |
|---|---|---|
| ≤ 1,675,000 | 100,000 (fixed) | price − 100,000 |
| ≤ 2,100,000 | 10% of price | 90% of price |
| > 2,100,000 | 25% of price | 75% of price |

- `equityRequirement(price)` returns the tier, required equity and maximum mortgage. `equityShortfall` = max(0, required −
  (equity available for purchase + verified grant)).
- `maxPriceForEquity(E)`: the tiers jump (100,000 at 1,675,000 → 167,500 just above), so the highest reachable price is
  the best over all tiers: tier 1 if E ≥ 100,000 → 1,675,000; tier 2 → min(E ÷ 10%, 2,100,000) when above 1,675,000;
  tier 3 → E ÷ 25% when above 2,100,000. The maximum affordable price is the lower of this and the payment limit.
- Every result still shows "נדרשת בדיקת זכאות למימון מול היועץ והבנק."

## 14. Repayment capacity from income (`src/engine/mortgage/incomeCapacity.ts`)
- Disposable income = net monthly income − existing monthly obligations.
- Repayment cap = a share of the disposable income: default 35%, at most 40% (above 40% the input is invalid).
- Maximum monthly repayment = disposable income × cap (0 when obligations ≥ income).
- Maximum mortgage = the principal whose Spitzer payment equals the maximum repayment (Mode D).
- Requested mortgage = the mortgage entered under the payment schedule, otherwise the required mortgage of the
  selected apartment. Its payment = Spitzer payment at the entered rate and term.
- Required net income = payment ÷ cap + obligations. Shortfall = required income − income when positive.
- Missing income → incomplete (never 0). The maximum monthly repayment used by the funding plan is income × cap
  when income is known, otherwise the entered maximum. Every result shows the bank-verification message.
- Example (synthetic): income 24,000, obligations 0, cap 35%, 4.5% for 25 years → repayment 8,400, maximum
  mortgage 1,511,247.

