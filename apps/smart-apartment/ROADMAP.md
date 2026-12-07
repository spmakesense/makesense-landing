# ROADMAP.md

Each milestone requires approval before it starts.

## M1: public calculator and engine ✅ (this release)
- Engine: VAT, Price Target 3.0 reference rule, price sources, mortgage (Spitzer, inverse, sensitivity, funding plan), rental.
- `/calculator`: 9 sections, synthetic example, localStorage draft, printable A4 report, simulated lead form.
- Tests: Vitest (engine and derive), Playwright at 390/768/1440 with axe.

**Remaining follow-ups for M1**
- Inspect the design-reference PDF, the G4 and the Price Target images once they are uploaded, then revise DESIGN.md and the rule coefficients.
- Confirm contact details, title, photos and the consultation wording (see REQUIREMENTS.md → Open questions).

## M2–M4: advisor workspace and presentation ✅ (0.4.0, browser-only demo)
Built as a **client-side demo**: all data lives in this browser's localStorage (`makesense-advisor-v1`), synthetic
data only. This replaces the planned local SQLite, so nothing is stored on a server before M5 security approval.
- M2 `/advisor/projects`: projects, developer-site viewer (sandboxed iframe + "open in new tab"; no proxy, no
  blocking-detection claim), G4 import (in-browser pdf.js text layer, or paste from Excel/Sheets) with a review screen,
  column mapping, reconciliation and provenance; inventory with filters, sort, editing, price sources and availability.
- M3 `/advisor/clients/[id]`: financial panel, hard requirements, weights 0–5, suitability statuses, weighted ranking
  with coverage, favorites and a transposed comparison, internal vs. client notes.
- M4 `/advisor/clients/[id]/selection` and `/presentation/[id]`: selection simulator, "taken" marking, ordered
  shortlist, construction payment schedule, document readiness, a live presentation (BroadcastChannel slide sync,
  storage-event data sync, field allow-list so internal notes never reach the client, per-client hidden slides).
- 0.5.0: end-of-meeting export of the presentation to PDF (print) and PPTX, in the browser.

**Not done (needs real documents or approval)**
- G4 parser acceptance against the real G4 (never uploaded). No OCR for scanned PDFs.
- Verified financing rules (Bank of Israel, Ministry of Construction): still no regulatory rule is applied.
- The /advisor pages are public (noindex) on the demo deployment. Synthetic data only until M5 auth.

## M5: production
Server-side PDF, QR, email, leads and CRM, authentication (Google + allow-list), Postgres, privacy and security review,
full E2E, Vercel deployment. Nothing is provisioned without approval.
