# TEST_PLAN.md

## Unit tests (Vitest), `npm test`
| File | Covers |
|---|---|
| `src/engine/pricing/priceTarget.test.ts` | Examples A and B (gross and net input), configurable VAT, discount and cap, zero and missing areas, garden, balcony > 30 and = 30, negative input, unknown VAT, fixed parking, official price precedence, no double VAT, no double discount, market value rejected, price comparison |
| `src/engine/mortgage/mortgage.test.ts` | Spitzer reference (1M, 5%, 30y = 5,368.22), zero interest, inverse, grant dedup and verification, funding gap, surplus, financing-ratio shortfall, affordability constraints, payment-to-income, invalid inputs, future equity not counted |
| `src/engine/rental/rental.test.ts` | Formulas, excluded costs, vacancy bounds, zero price, cash-on-cash, scenarios |
| `src/lib/calculator/derive.test.ts` | Example A through the UI path, official price precedence, unknown VAT fallback, determinism, empty state, program warning, no rent → no rental result |

## End-to-end (Playwright), `npm run e2e -- --trace off`
Projects: `mobile-390`, `tablet-768` and `desktop-1440`. Each runs `e2e/calculator.spec.ts`:
- no horizontal page overflow
- Example A 4-room final price 1,698,595 shows in the price table
- missing values show "—"
- axe (WCAG 2 A/AA): no serious or critical violations
- the lead form shows the "סביבת הדגמה: הפרטים לא נשלחו" simulation message
- contact consent is required
- the report page renders the price without overflow

## Manual checks per milestone
- Screenshots at 390/768/1440. Read them, don't just generate them.
- Print `/calculator/report` to A4 PDF: RTL is correct, text is selectable, page breaks are sensible.
- Keyboard: skip link, focus rings, table regions are focusable, `<details>` work.
- Check that no network requests go to third parties at runtime (fonts are self-hosted).

## Not yet covered
- Screen-reader walkthrough (NVDA/VoiceOver).
- G4 extraction acceptance tests (M2, against the real document).
- Visual regression baselines.
