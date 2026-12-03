# ROADMAP.md

Each milestone requires approval before it starts.

## M1: public calculator and engine ✅ (this release)
- Engine: VAT, Price Target 3.0 reference rule, price sources, mortgage (Spitzer, inverse, sensitivity, funding plan), rental.
- `/calculator`: 9 sections, synthetic example, localStorage draft, printable A4 report, simulated lead form.
- Tests: Vitest (engine and derive), Playwright at 390/768/1440 with axe.

**Remaining follow-ups for M1**
- Inspect the design-reference PDF, the G4 and the Price Target images once they are uploaded, then revise DESIGN.md and the rule coefficients.
- Confirm contact details, title, photos and the consultation wording (see REQUIREMENTS.md → Open questions).

## M2: projects and inventory
Projects, developer-site viewer (iframe where allowed, otherwise an external link; no proxy), G4 extraction
(pdfplumber, review screen with provenance), apartment inventory with filters, price sources.

## M3: clients and suitability
Clients, financial panel, verified financing rules (Bank of Israel and Ministry of Construction sources, after approval),
suitability statuses, weighted ranking, favorites, comparison.

## M4: selection day and presentation
Selection simulator, availability, shortlist, construction payment schedule, document readiness, presentation
(BroadcastChannel sync, field allow-list so internal notes never reach the client).

## M5: production
Server-side PDF, QR, email, leads and CRM, authentication (Google + allow-list), Postgres, privacy and security review,
full E2E, Vercel deployment. Nothing is provisioned without approval.
