# בוחרים דירה נכון — MAKE SENSE

A calculator and advisory platform for winners of Israeli subsidized-housing lotteries.

**Status: Milestones 1–4.** The public calculator, the advisor workspace (`/advisor`) and the live presentation
(`/presentation/[id]`) are built. All data is synthetic and stays in the browser (localStorage).
No server-side storage, no email and no authentication (M5).

## Requirements
Node.js 22+ and npm.

## Run locally
```bash
cd apps/smart-apartment
npm install
npm run dev
```
Open http://localhost:3000/calculator (`/` redirects there). The printable report is at `/calculator/report`. The borrower guide (road map) is at `/mortgage-guide`.

## Tests
```bash
npm test                     # engine + derive unit tests (Vitest)
npm run lint                 # TypeScript strict type-check
npm run e2e -- --trace off   # Playwright: 390 / 768 / 1440 px, axe accessibility, report page
```
`npm run e2e` builds the app and serves it on port 3100. If a server is already running on 3100, it reuses it.
It uses the Chromium that Playwright 1.63.0 installs. Run `npx playwright install chromium` once if needed.

## Production build
```bash
npm run build
npm start                    # port 3000
```

## Data and privacy
- Inputs are saved only in the browser's localStorage, under the key `makesense-calculator-v1`. "ניקוי הטופס" clears them.
- The lead form is a simulation. Nothing is sent. The UI says so explicitly.
- No environment variables are needed for M1. See `.env.example` for future ones. Never commit real values.

See `CLAUDE.md` for rules, and `CALCULATIONS.md` for formulas.
