# AImpact — Business efficiency diagnosis (MVP)

A SaaS that turns an SMB's headcount, processes and software spend into a prioritized, financially honest efficiency plan. Built from PRD v1.0, Phase One.

## Repository layout

| Folder | What | Railway service |
|---|---|---|
| `frontend/` | The full Next.js app (UI, API routes, Prisma, Neon Auth) | `frontend` |
| `backend/` | A small standalone Node.js server, health check only for now | `backend` |

Railway environments: `production` deploys from `main`, `dev` deploys from `dev`.

## Run locally

All commands below run in `frontend/`.

```powershell
cd frontend
npm install
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

`frontend/.env` needs `DATABASE_URL` / `DIRECT_URL` (Neon Postgres, pooled / direct) and `NEON_AUTH_BASE_URL` / `NEON_AUTH_COOKIE_SECRET` (Neon Auth). See `.env.example`.

Open http://localhost:3000 (Hebrew, RTL) or http://localhost:3000/en. Sign in with email + password, Google, or a one-time code sent by email (Neon Auth sends the emails). To see `/admin/catalog` and `/admin/metrics`, sign in with an email listed in `ADMIN_EMAILS` using Google or an email code: admin access requires a verified email.

Optional: set `ANTHROPIC_API_KEY` in `frontend/.env` to enable the free-text extraction and the AI-worded clarifying questions. Without it, the app works fully on forms.

## Tests

Run in `frontend/`.

```powershell
npm test
```

Engine unit tests, including golden cases for the 3 PRD scenarios and the "iron rule".

```powershell
npx playwright install chromium
npm run e2e
```

Browser end-to-end test for scenario 2. It needs the Playwright browser download first.

## Architecture

Paths are relative to `frontend/`.

| Area | Where | Notes |
|---|---|---|
| Engine (pure TS, no I/O) | `src/engine/` | `analyze(profile, catalog)` → `Report`. Runs on the server for reports and in the browser for the simulator. |
| Financial rules | `employerCost.ts`, `severance.ts`, `roi.ts`, `benefits.ts` | 25–30% employer multiplier; Section 14 severance; PRD ROI and break-even formulas. |
| Iron rule | `benefits.ts` (`PnLSaving` branded type) | Hours turn into P&L money only through a confirmed FTE reduction. Revenue only counts with a redirect plus a known value per hour. Hire avoidance is shown as *avoided cost*, never as P&L. |
| Recommendation rules | `src/engine/rules/` | Duplicate SaaS, unused seats, low usage, process change vs. automation (alternatives, counted once), hire vs. automate. |
| Confidence | `confidence.ts` | Exact > range > benchmark. Benchmark-heavy input is capped at Medium. Lists what would raise confidence. |
| Benchmarks | `src/benchmarks/` | Vertical task splits and indicative salaries. Always labeled as benchmarks. |
| Catalog | `src/catalog/` | 43 seeded tools, all **unverified** until an admin verifies them. A Claude-assisted price check creates proposals that an admin approves. |
| AI | `src/ai/` | Claude (`claude-opus-5-5`, low effort, refusal fallbacks). Extracts structure from free text and words questions. It never computes numbers and never receives salaries. |
| Paywall | `src/paywall/` | Free-tier redaction happens server-side. The payment provider is a mock (`payments.ts`). |
| Import | `src/ingest/`, `/api/upload` | CSV/XLSX parsed in memory; files are never stored. |

## Deviations from the plan

- **Postgres on Neon** (branch `dev` for development). The original SQLite migrations are kept in `prisma_sqlite_archive/`.
- **Wizard answers are stored as one validated JSON profile** per diagnosis (Zod), not as normalized tables.
- **Neon Auth (Managed Better Auth)** for sign-in: email + password, Google, and email one-time codes. Users and sessions live in the `neon_auth` schema; the app's `User.id` is the Neon Auth user id (`src/lib/auth.ts`). Auth requests are proxied through `/api/auth/[...path]`, and `src/proxy.ts` refreshes the session and completes the Google sign-in.
- **PDF export uses a print-optimized page** with the browser's "Save as PDF". Server-side PDF libraries render Hebrew RTL incorrectly.
- **Claude model is `claude-opus-5-5`** (the plan said Sonnet). Change `AI_MODEL` in `src/ai/client.ts` to trade quality for cost.

## Before production

- Real payment provider (hosted card page only) in `src/paywall/payments.ts`.
- Neon Auth on the production branch: custom SMTP (the shared sender is for development), your own Google OAuth app, the production domain as a trusted domain, and a new `NEON_AUTH_COOKIE_SECRET`. See https://neon.com/docs/auth/production-checklist.md
- Verify catalog prices: every seeded price is indicative.
- Review salary benchmarks and the employer multiplier with an Israeli payroll expert. Have a lawyer review the severance and Section 14 wording.
