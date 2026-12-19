# DESIGN.md

> **Provisional.** These tokens come from the brief and from measurements of the MAKE SENSE logo.
> The reference guide PDF ("משכנתה הפוכה – MAKESENSE") has not been inspected yet.
> Once it is uploaded to `references/`, compare it page by page and update this file. Copy its visual
> language only, never its content.

## Direction
Since 0.7.0 the public calculator has its own identity as **שיראל פרגר, יועץ משכנתאות** (it no longer follows a
third-party reference site): Rubik (the advisor's MoneyFlow brand font), a navy header bar with the advisor's name,
an advisor-led hero (photo, name, one quiet diagonal), warm paper background (#F6F5F1), and chapter headings as
"01 / שלב 1 · עם שיראל" under a thin rule. Accent: the advisor's secondary colour sky #30A3D5, on navy only.
No grid background, no colored eyebrow pills, no step chips.

Since 0.9.0 the calculator page has **two parts**, shown one at a time (store `part`, not persisted):
1. **אפיון והזנת פרטים** — report picker, project, apartments, financial frame (with purchase costs),
   payment-schedule assumptions, rental assumptions (rent per type), notes.
2. **צפייה בנתוני הדוח** — prices, mortgage and affordability, contractor schedule, rental results, guide, report.
Two large step buttons sit under the hero (`PartTabs`), a compact two-segment switch opens the header's chapter row,
and each part ends with a button to the other part. Chapter eyebrows read "חלק 2 · שלב 3". Links to a chapter of
the other part (`SectionLink`, `goToSection`) switch parts first; `#results` or a results chapter id deep-links to part 2.
Results never contain inputs; each results chapter links back to its assumptions where useful.

An editorial long-form guide, not a dashboard of icon cards. Each chapter opens with:
- a large turquoise chapter number ("01")
- a heavy (900) Hebrew title under a thick brand-blue rule
- a short lead paragraph

White information surfaces sit on a pale page background, and the sections alternate between page and white.
The hero and the consultation CTA are deep blue. A geometric blue and turquoise band closes the hero and the report.

## Color tokens (`src/app/globals.css`, `@theme`)
| Token | Hex | Use |
|---|---|---|
| brand | #004AAD | primary actions, rules, key panels (measured from the logo) |
| brand-deep | #00377D | hero, CTA, headings |
| turquoise | #20AFC2 | graphics and backgrounds only, or text on deep blue. **Never body text on light backgrounds** |
| turquoise-ink | #168A9B | large decorative numerals on light surfaces (≥3:1, large text) |
| teal | #08798B | turquoise-family text on light surfaces (AA) |
| cyan-light | #DDF3F7 | info notes, highlighted rows |
| page | #F3F5F8 | page background |
| surface | #FFFFFF | cards, tables |
| ink | #17334D | body text |
| ink-2 | #526273 | secondary text |
| line | #DCE3EA | borders |
| sun / sun-bg / sun-ink | #F5B82E / #FFF4D6 / #8A5300 | eyebrow chips and counters (text always sun-ink on sun-bg) |
| positive / warning / negative | #247453 / #946200 / #B42318 | status. Always paired with text and an icon, never color alone |

No gold and no purple.

## Typography
Heebo is self-hosted through `@fontsource/heebo` (OFL), weights 400–900. It needs no external font requests.
- Display/H1: clamp(34px→60px), weight 900
- H2: 28–36px, weight 900
- Body: 16–18px
- Tables: 13–15px
- Money uses `tabular-nums` (`.tabular` / `.num`)

## Spacing, shape, elevation
- Spacing scale: 4/8/12/16/24/32/48/64.
- Max width 1200px, with 16px gutters on mobile.
- Radius: 20px for cards and panels (18px for inner cards), 10–12px for inputs and buttons.
- Page background #F4F7FB with a faint grid (`.bg-grid`) in the hero; floating pill header on the calculator.
- Touch targets are at least 44px.
- Shadows: `soft` (0 1px 2px) and `raised` (0 4px 16px), both tinted ink.
- Motion: 150–200ms, disabled under `prefers-reduced-motion`.

## Component rules
- Use a card only to group things. Never put a card inside a card.
- **Phone first.** A table with more than 4 columns never needs sideways scrolling:
  - Per-apartment tables (price comparison, rent vs. mortgage) are shown as one `RecordCard` per apartment
    below `xl` (1280px): the row header becomes the card title, the key columns become lines, and the rest sits
    under a collapsed "פירוט מלא". The full table appears from `xl`.
  - Monthly payment by term is a row of 4 tiles (2×2 on a phone), not a table.
  - "איזו דירה אפשר לקנות?" is a list: each apartment with price, mortgage, financing ratio, payment and status.
  - Sensitivity analyses (interest rate, rental downside scenarios) sit in a `Collapsible` that starts closed,
    with compact cells so the 5-column rate table fits 390px.
  - The A4 report (page and preview) is scaled to the screen width with `FitToWidth` (CSS `zoom`, never above 1,
    reset for print), like a PDF viewer.
- Any remaining wide table scrolls inside its own focusable region (`TableScroll`: `role=region`, `tabIndex=0`, `relative`).
  The page itself never scrolls horizontally.
  **Gotcha:** a scroll container must be `position: relative`. Otherwise absolutely-positioned `sr-only` labels
  inside it escape the clipping and widen the page. Grid children get `min-width: 0` globally.
- Missing values show "—" with the screen-reader text "אין מספיק נתונים".
- Number inputs use text type with `inputMode="decimal"`. Digits are grouped when the field is not focused.
  The unit badge sits on the physical left.
- Status tags always include text.
- Icons come from lucide-react. Directional icons (arrows) point by RTL meaning.
- Decorative duplicates (the report preview) are `aria-hidden` and `inert`.

## Public theme (0.13.0)
Applied with the `theme-public` class on the page wrapper; it overrides the tokens above and restyles the shared
primitives through hook classes (`ui-btn`, `ui-panel`, `ui-input`, `ui-note`, `ui-table`). Colours: white and blue
(brand #004aad, navy #002a63, light blue #8fd0f2 on navy only, soft band #f4f8fc). Fonts: Heebo (body and heavy
headlines) and Karantina 300 (`.accent`, the light second line of a two-tone headline). Patterns, studied from a
reference site in Dec 2026 (structure only; no content, images or artwork copied): pill buttons (`btn-accent` gradient),
cards with a 3-4px blue top rule and 18-28px radius, centred step headings with a gradient numeral (`grad-num`) and a
letter-spaced eyebrow, a navy stepper card for the two parts, alternating bands, a floating pill summary bar on phones,
and `LineArt` (an original line drawing) as a quiet decoration on navy bands. No photos (none approved).

## Advisor workspace
- Shell: white header, demo banner (warning tone), right sidebar on lg+, fixed bottom navigation (4 items) below lg. Max width 1600.
- Lists become cards below xl (inventory) or md (payment schedule); tables only where they fit.
- The ranked list shows the top 8 with "הצגת כל N הדירות".
- Presentation: full-width, deep-blue header with the geometric band, large numbers, sticky bottom navigation;
  slide tabs only from lg. Keyboard: ←/→, PageUp/PageDown, F (fullscreen); ignored while typing in a field.

## Imagery
- `public/brand/advisor-portrait.jpg` is cropped from the advisor photo already on the landing page.
- Logos are extracted from the landing page's embedded logo.
- No stock or invented family photos. Approved photos are still an open question.

## Print (A4)
`@page { size: A4; margin: 14mm 12mm }` (report); the presentation PDF deck uses A4 landscape, 10mm. Utility classes: `.no-print`, `.print-break`, `.avoid-break`.
The report is printed from `/calculator/report` through the browser, which keeps text selectable and RTL correct.
