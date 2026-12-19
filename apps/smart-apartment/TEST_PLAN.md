# TEST_PLAN.md

## Unit tests (Vitest), `npm test`
| File | Covers |
|---|---|
| `src/engine/pricing/priceTarget.test.ts` | Examples A and B (gross and net input), configurable VAT, discount and cap, zero and missing areas, garden, balcony > 30 and = 30, negative input, unknown VAT, fixed parking, official price precedence, no double VAT, no double discount, market value rejected, price comparison |
| `src/engine/mortgage/mortgage.test.ts` | Spitzer reference (1M, 5%, 30y = 5,368.22), zero interest, inverse, grant dedup and verification, funding gap, surplus, financing-ratio shortfall, affordability constraints, payment-to-income, invalid inputs, future equity not counted |
| `src/engine/rental/rental.test.ts` | Formulas, excluded costs, vacancy bounds, zero price, cash-on-cash, scenarios |
| `src/lib/calculator/derive.test.ts` | Example A through the UI path, official price precedence, unknown VAT fallback, determinism, empty state, program warning, no rent → no rental result, default/empty cap, shared area defaults, which apartment fits the estimated maximum price (and null when it cannot be estimated) |

## End-to-end (Playwright), `npm run e2e -- --trace off`
Projects: `mobile-390`, `tablet-768` and `desktop-1440`. Each runs `e2e/calculator.spec.ts`:
- no horizontal page overflow
- missing values show "—"
- axe (WCAG 2 A/AA): no serious or critical violations
- the lead form shows the "סביבת הדגמה: הפרטים לא נשלחו" simulation message
- contact consent is required
- the report page renders the price without overflow
- the default 600,000 cap gives 1,598,595; 500,000 gives Example A; an empty cap asks for a value
- number fields keep their grouping while typing
- apartment rows start collapsed; the price chart shows the discount
- every visible table fits its screen without horizontal scrolling (with all collapsibles opened)
- sensitivity analyses start collapsed and open on click
- "איזו דירה אפשר לקנות?": 4 rooms within, 5 rooms above the estimated maximum price (synthetic example)
- notes and meeting summary persist after reload and print in the report
- purchase costs by category: total updates, an emptied item is not counted, the report lists entered items
- phone: the chapter chip follows the scroll position; the summary bar shows price and monthly payment

`e2e/advisor.spec.ts` (synthetic example, all three viewports):
- every advisor page loads with the demo banner, has no page overflow and no serious/critical axe violations
- inventory room filter narrows the list
- pasted table: total row skipped, review and reconciliation shown, approval adds the units
- client ranking shows suitability and toggles a favorite
- selection day: marking the next choice as taken moves the next choice
- two parts: setup shown first, results on request, deep link to a results chapter, end-of-part buttons; axe and overflow checks run in both parts
- rent + mortgage chart: visible with the example, mortgage-only toggle changes the figures, a manual mortgage amount and an empty rent are reflected, the report shows the chart
- contractor schedule: the first 20% shows "לא צמוד", the total follows the index rate, a missing rate shows a warning, no page overflow
- report picker: unticked comparisons (schedule, prices) are left out of the report, both pickers stay in sync
- presentation: no internal note on any slide, client summary and the verification message shown, axe clean
- export: PPTX download with an ASCII name; under print media the PDF deck has 8 pages and no internal note

Unit tests also cover suitability, ranking, schedule and selection (`src/engine/advisor.test.ts`) and the G4 parser,
unit derivation, presentation allow-list and URL validation (`src/lib/advisor/advisor.test.ts`).

## Manual checks per milestone
- Screenshots at 390/768/1440. Read them, don't just generate them.
- `/mortgage-guide`: the road map has 9 stations, key figures carry the bank-check note, sources are listed, no horizontal scroll at 390.
- Print `/calculator/report` and check that no table is cut at the page edge (8-column schedule, mortgage table).
- Each input has an "i" button; the explanation opens and closes with the button and Escape.
- Print `/calculator/report` to A4 PDF: RTL is correct, text is selectable, page breaks are sensible.
- Keyboard: skip link, focus rings, table regions are focusable, `<details>` work.
- Check that no network requests go to third parties at runtime (fonts are self-hosted).

## Not yet covered
- Screen-reader walkthrough (NVDA/VoiceOver).
- G4 extraction acceptance tests against the real document (not uploaded yet).
- Visual regression baselines.
- Questionnaire (e2e): one question at a time, a tap moves on, back/next, rooms toggle, last step opens part 2, axe clean.
- Income sliders (e2e + unit): 500 ₪ steps, max mortgage updates, required income and shortfall, cap above 40% rejected.
- Duplicates (e2e): prices appear only in the price comparison.

