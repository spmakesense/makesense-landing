# CHANGELOG

## 0.15.0 (2026-12-19)
### Removed
- The public calculator no longer asks for the housing program, the pricing method or the price source. Prices are
  always computed from the per-sqm prices with the Price Target 3.0 reference rule (still labelled unverified); an
  official price per apartment can still be entered as an override.
- Lottery details are reduced to lottery number, city and selection position (removed: project name, neighbourhood,
  developer, tender number, complex number, number of apartments). The report cover shows the three kept details.
- The questionnaire drops its first two questions (program, pricing method): 12 questions.
- Store version 9: older drafts are moved to the per-sqm method and the removed details are cleared.

## 0.14.0 (2026-12-19)
### Added
- Part 1 is a questionnaire: one question on screen, answered with a tap where possible (a tap moves on),
  "next"/"previous", a progress bar, and the last step opens part 2. The full form is one tap away
  ("כל השדות בטופס אחד") and the choice is remembered. Store version 8.
- Income and obligations as sliders in 500 ₪ steps (with −/+ buttons and an exact-amount box), a repayment cap
  of the disposable income (default 35%, at most 40%), and below them the maximum mortgage by income and the net
  income needed for the requested mortgage, with the missing amount when it is short (engine: `incomeCapacity`,
  CALCULATIONS.md §14). The maximum monthly repayment now comes from income × cap; it is printed in the report.
### Changed
- Fewer repeated price lists: apartment prices are listed once, in the part-2 price comparison. Removed the second
  price chart, the price per type in the part-1 apartment list and in "which apartment can you buy", and the
  rent-vs-payment bar chart that repeated the rental table. "How the price was calculated" shows one apartment,
  chosen with the apartment picker.

## 0.13.0 (2026-12-19)
### Changed
- Public look (`.theme-public` in globals.css) for /calculator, its report, /mortgage-guide and the FlowPages page.
  White and blue stay the colours. Layout and phone UI follow a reference site the advisor chose: two-tone headlines
  (heavy Heebo + light condensed Karantina), pill buttons, cards with a blue top rule, centred step headings with a
  large gradient numeral, a navy two-step indicator for the two parts, alternating white and soft-blue bands,
  a floating navy pill bar on phones, an original line drawing of a residential street, a navy centred footer.
  The advisor workspace is unchanged.

## 0.12.0 (2026-12-19)
### Added
- Financing tiers for lottery winners (CALCULATIONS.md §13), the default rule: up to 1,675,000 ₪ equity 100,000 ₪,
  up to 2,100,000 ₪ 10%, above 25%; maximum mortgage = price − required equity. A single financing ratio can still be
  chosen. Results show required equity and maximum mortgage. Store version 7.
- Under the rent + mortgage chart: the payment table for the construction period — each period with an unchanged
  monthly cost (mortgage, rent, monthly total, period total), the totals until delivery and the payment from delivery.
  Also in the report.
- An "i" button above every input opens a short explanation of what to enter (`src/content/fieldHelp.ts`).
### Fixed
- The printed/PDF report no longer cuts wide tables: headers wrap and cells are tighter on A4.

## 0.11.1 (2026-12-10)
### Changed
- The initial consultation call is labelled "ללא עלות" (approved by the advisor) on the calculator, the mortgage guide,
  the FlowPages page and the email drafts. Paid advisory work is not described as free.

## 0.11.0 (2026-12-09)
### Added
- `/mortgage-guide`: a separate, simple borrower guide. A 9-station road map (budget → approval in principle → mix →
  documents → appraisal → insurance → signing and liens → release by the payment schedule → living with the mortgage),
  each with what to prepare and one tip; key figures, the main tracks, a short glossary and the sources. Content is
  rewritten in our own words from public bank guides (Hapoalim 2018, Discount, Jerusalem 2022) in `src/content/mortgageGuide.ts`;
  figures are marked as general and to be checked with the bank. Linked from the header and the guide chapter.
### Fixed
- The button at the end of each part keeps clear of the phone summary bar (scroll margin).

## 0.10.0 (2026-12-09)
### Added
- Part 1, chapter 04 "לוח תשלומים, משכנתה ושכירות": current rent (optional), mortgage amount (optional, defaults to the
  calculated one) and repayment during construction (full, or interest only until delivery).
- Part 2, schedule chapter: a continuous line chart of the monthly cost by month since signing — rent + mortgage and
  mortgage alone (toggle), delivery marked, hover/tap read-out, key figures and a month-by-month table. Also in the report.
- Engine `schedule/cashflow.ts` with tests (CALCULATIONS.md §12). Store version 6.

## 0.9.0 (2026-12-08)
### Changed
- The calculator page is split into two parts: part 1 "אפיון והזנת פרטים" (all inputs) and part 2
  "צפייה בנתוני הדוח" (all results, the guide and the report). Step buttons under the hero, a part switch in the
  header, a button at the end of each part, and deep links (`#results`, `#mortgage`, ...).
- Financial inputs, payment-schedule assumptions, rental assumptions (now with rent per apartment type) and notes
  moved to part 1 chapters `finance`, `schedule-setup`, `rental-setup`, `notes`. The results tables show rent as a value.
- Chapter numbers restart in each part; eyebrows read "חלק N · שלב M".

## 0.8.0 (2026-12-08)
### Added
- Chapter 05 "לוח תשלומים לקבלן": the typical contractor schedule (7% / 13% within 45 days / 5 × 14% / 10%) for the
  selected apartment, with the split between equity and mortgage and the estimated construction-input indexation per
  payment (first 20% not linked, the rest linked on 50%). Inputs: estimated annual index and months to delivery.
  Table on desktop, one card per payment on phones. Engine: `schedule/contractor.ts` (CALCULATIONS.md §11).
- Report picker at the top of the page (and above the report): choose which comparisons the summary report includes
  (prices, mortgage, affordability, schedule, rental, selection-day checklist, notes). Cover, summary, advisor and
  assumptions are always included. New report section for the contractor schedule and for affordability.
### Changed
- Chapters renumbered: rental 06, guide 07, report 08. Store version 5 (adds schedule and report options).

## 0.7.0 (2026-12-08)
### Changed
- Own visual identity for the advisor, distinct from third-party sites: Rubik font, navy header with
  "שיראל פרגר · יועץ משכנתאות" and a plain tab row, advisor-led navy hero with photo and live price preview,
  warm paper background, chapter headings "01 · שלב 1 · עם שיראל", smaller radii, no grid or chips.
- Tokens: brand-deep #002A63, new sky #30A3D5 (advisor secondary colour), page #F6F5F1, line #E4E1DA.
- FlowPages page uses Rubik and the same consultation styling.

## 0.6.0 (2026-12-08)
### Added
- MoneyFlow FlowPages build of the calculator (`npm run flowpages`, `scripts/build-flowpages.mjs`): the same
  components and engine bundled into `flowpages/public/calculator.{js,css}` (served by jsDelivr from this public
  repository at a pinned commit) and a small page (`flowpages/src/page.html`) with a plain lead form
  (name, phone, email, unticked marketing consent), booking/WhatsApp/phone buttons and the booking calendar slot.
  Calculator inputs never leave the browser; only the form fields become a FlowPages lead.
- `src/lib/runtime.ts` (`FLOWPAGES` flag) and `src/lib/assets.ts` (brand image paths; data URIs in the FlowPages
  build). In FlowPages the header is not sticky, there is no fixed summary bar, and the report prints in place.

## 0.5.1 (2026-12-07)
### Changed
- Purchase costs are entered by category (own lawyer, developer legal fees, appraisal, bank fees, mortgage advice,
  purchase tax, indexation estimate, upgrades, other) in a collapsible list; the engine sums only entered items
  (`totalAcquisitionCosts`, null when nothing is entered). The report lists the entered items.
- Phone-first expense rows (label on the right, compact input on the left) for purchase costs and rental expenses.
- Calculator drafts migrate to version 4: an old single purchase-costs total moves to "אחר".
- Advisor client profiles keep one purchase-costs total for now.

## 0.5.0 (2026-12-07)
### Added
- End-of-meeting export of the client presentation, built in the browser only (nothing is uploaded):
  - PDF: a print-only deck (cover + one landscape A4 page per visible slide) saved through the print dialog.
    "PDF" in the presentation nav prints; on the selection page it opens the presentation with `?print=1`.
  - PPTX: an editable PowerPoint file (pptxgenjs 4.0.1, loaded on demand), RTL text and right-to-left tables.
  - Both read only the allow-listed presentation model, so internal notes never reach a file.
  - File name is ASCII (`MAKE-SENSE-meeting-summary-YYYY-MM-DD.pptx`); the client label is inside the file.
- Selection page: "סיום פגישה: ייצוא המצגת ללקוח" panel.
- Calculator: floating header with a chapter chip bar that follows the page; a mobile summary bar (price and
  monthly payment of the selected apartment) linking to the mortgage chapter.
- Advisor: bottom navigation on phones and tablets (replaces the drawer).
### Changed
- Visual refresh in the style of the reference site: light page with a faint grid, white rounded cards, sun-yellow
  eyebrow chips ("פרק 2 מתוך 7"), numbered step chips in the hero, softer shadows, larger radii.
- Phone forms use two columns with shorter labels; grant and project details are collapsed by default.
- Presentation: swipe between slides, progress bar, slide counter chip.
### Notes
- `next.config.ts` strips the `node:` scheme on the client so pptxgenjs uses its browser build; `npm audit` reports
  `image-size` through pptxgenjs, which is not part of the browser bundle.
- Tests: 96 E2E (export and phone chapter-bar tests added).

## 0.4.1 (2026-12-03)
### Changed
- "איך חושב המחיר?" is written in plain Hebrew steps (שלב 1–6) instead of min/max notation. The weighted area reads
  e.g. "100 מ״ר עיקרי + מרפסת 12×0.3 + מחסן 6×0.4 + חניה 1×2"; a balcony over 30 sqm says that only 30 count.
- When the discount cap binds, the explanation states the actual discount (e.g. "ועומדת על 0.5%").
- Cross-checked against an independent calculator (12,155 / 16,797 net, cap 600,000 → 1,540,610). Unit-tested.

## 0.4.0 (2026-12-03)
### Added
- Advisor workspace `/advisor` (M2–M4), browser-only with synthetic data: projects, developer-site viewer, G4 import
  (PDF text layer or paste) with review and reconciliation, inventory, clients with suitability and weighted ranking,
  favorites comparison, selection-day simulator, shortlist, documents, construction payment schedule.
- Live presentation `/presentation/[id]` with slide sync from the advisor screen and a field allow-list.
- Engine: suitability, ranking, payment schedule, selection simulator.
- Tests: 78 unit, 90 E2E (advisor spec added).

## 0.3.0 (2026-12-03)
### Added
- "הערות וסיכום פגישה": two free-text fields (notes; meeting summary and next steps) in the report chapter.
  Saved in this browser only, printed in the report. Drafts migrated to version 3.
- "איזו דירה אפשר לקנות?" replaces "כמה דירה אפשר לקנות?": every apartment type is marked within or above the
  estimated maximum price, with price, mortgage, financing ratio, payment and the budget status.
### Changed
- Phone layout: tables with more than 4 columns become one card per apartment below 1280px (price comparison,
  rent vs. mortgage, with the rent input on the card). Monthly payment by term is shown as 4 tiles.
- Interest-rate sensitivity and the rental downside scenarios are collapsed by default and fit a 390px screen.
- The report page and its preview scale to the screen width; printing is unchanged.
- Rental assumptions use two columns on a phone.

## 0.2.2 (2026-12-03)
### Changed
- Price chart shows the discount amount (base price − price used for analysis) above each bar, e.g. "270,185 ₪ הנחה".
- Apartment types are now compact rows that start collapsed (name, area, parking, price or "חסרים נתונים").
  A row expands for editing and collapses with "סיום ומזעור". A newly added type opens automatically.

## 0.2.1 (2026-12-03)
### Changed
- Discount cap is pre-filled with 600,000 ₪. An empty cap (or discount rate) now shows "יש להזין תקרת הנחה." instead of
  silently using the rule's reference value. The synthetic example's 4-room price is therefore 1,598,595 ₪
  (Example A, with a 500,000 cap, is still 1,698,595 ₪ and is still tested).
### Fixed
- Number fields no longer rewrite their text on focus. Previously, selecting the value and typing could append digits to
  the old value (e.g. "600,000,700,000"). Grouping is now kept while typing, with the caret restored.

## 0.2.0 (2026-12-03)
### Added
- Shared project areas, entered once: balcony, storage, and main area for 3/4/5/6 rooms. Apartment types inherit them;
  a type's own value overrides, and clearing it restores the shared value. The example now includes a 6-room type.
- Hero live-results card (price, monthly payment, equity, mortgage, financing ratio) computed from the form.
### Changed
- Redesigned hero (larger headline, three-step outline, brand geometry) and chapter headers.
- Shorter, clearer chapter titles and intros.
- Stored drafts migrated to version 2.

## 0.1.1 (2026-12-03)
### Changed
- Discount cap and discount rate hints now state that any value can be entered. The 500,000 ₪ / 25% figures are reference values only, not limits.
- Added unit and E2E tests: a 600,000 ₪ cap gives 1,598,595 ₪ for the 4-room example.

## 0.1.0 — Milestone 1 (2026-12-03)
### Added
- Next.js 15 app `apps/smart-apartment`. The root landing page is unchanged.
- Engine `1.0.0`:
  - decimal money helpers
  - VAT handling with status tracking
  - Price Target 3.0 reference rule `1.0.0-reference`, with steps and binding-constraint explanation
  - price-source resolution
  - Spitzer amortization, inverse and sensitivity matrix
  - funding plan
  - rental yield and cash flow
- Public calculator `/calculator`:
  - hero
  - project, apartment types, price comparison, mortgage, rental, guide and checklist, report and consultation
- Printable A4 report `/calculator/report`.
- Synthetic example data, localStorage draft and a simulated lead form.
- Design tokens (provisional), self-hosted Heebo and brand assets extracted from the landing page.
- Vitest unit tests and Playwright E2E at 390/768/1440 with axe.
- Security headers (nosniff, Referrer-Policy, X-Frame-Options SAMEORIGIN, Permissions-Policy). The site is `noindex`.
