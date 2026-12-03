# DATA_MODEL.md

## M1 (implemented): client-side calculator state
Stored only in the browser's localStorage (`makesense-calculator-v1`, zustand persist). There is no server.
Numbers are stored as **strings**, so empty means `""` → `null`, never 0.

```ts
CalculatorState {
  isExample: boolean                                  // synthetic example loaded
  project: ProjectForm {
    program: HousingProgramId                         // price_target | … (see HOUSING_PROGRAMS)
    pricingMethod: "price_target_3_reference" | "official_only"
    lotteryNumber, city, neighborhood, projectName, developer,
    tenderNumber, complexNumber, subsidizedCount, selectionPosition
    grantAmount, grantVerified: boolean
    basePriceNet, updatedPriceNet                     // per sqm, excluding VAT
    vatPercent, discountPercent, discountCap, priceSource
  }
  defaults: DefaultsForm {                            // entered once for the whole project
    balconyArea, storageArea, area3, area4, area5, area6   // main area by room count
  }
  apartments: ApartmentTypeForm[] {                   // empty mainArea/balconyArea/storageArea = inherit default
    id, label, rooms, mainArea, balconyArea, gardenArea, storageArea, parkingCount,
    officialPrice, officialPriceVat: "includes" | "excludes" | "unknown",
    marketValue, monthlyRent
  }
  finance: FinanceForm {
    availableEquity, additionalEquity, additionalEquityDate, monthlyNetIncome,
    existingObligations, desiredPayment, maxPayment, ratePercent,
    acquisitionExpenses, financialReserve, years, financingRatioPercent
  }
  rental: RentalForm {
    vacantMonths, maintenance, insurance, management, buildingFees,
    repairsReserve, taxes, other,                     // monthly amounts (engine converts to annual)
    renovation, furnishing                            // one-off
  }
  notes: NotesForm { notes, meetingSummary }          // free text, max 4,000 chars each; printed in the report
  selectedApartmentId: string | null
}
```
Notes stay in this browser only and are never sent. Loading the example keeps them; "clear all" clears them.
The UI asks not to write identifiers (ID or bank account numbers). Drafts from v2 are migrated to v3 with empty notes.
Area resolution (`resolvedAreas`, `state.ts`): the type's own value if entered, otherwise the shared default
(main area by `rooms` 3–6). If neither exists, the value is missing and the price is incomplete. It is never treated as 0.
Persisted drafts from v1 are migrated to v2 with empty defaults, so their existing values remain per-type overrides.

Derived results are **never stored**. They are recomputed by `deriveCalculator(state)`.

## Engine types (`src/engine`)
- `PriceInput { value, vatStatus }`
- `PriceRecord { kind, price, verification, sourceDate, ruleVersion }`
- `PricingRule { id, program, version, status, coefficients, discountRate, discountCap, vatRate, … }`
- `Grant { id, label, amount, verified }`
- `Issue { code, severity, message, field }`
- `Step { label, formula, value, unit }`

## Planned (M2–M5), see the plan
- Project, SourceDocument, ExtractionField (page, row, bbox, confidence), Apartment
  (key: project + plot + building + apartment; plot and floor stored as strings).
- Client, Consultation, FinancialProfile, RentalScenario, Override `{original, overridden, reason, by, at}`.
- PricingRule and FinancingRule with `verificationStatus`, `sourceUrl` and `verifiedAt`.
- Report snapshot: frozen inputs, rule versions and engine version.
- M2–M4 use local SQLite through Drizzle. M5 uses managed Postgres with the same schema.
