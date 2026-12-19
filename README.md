# Campaign Budget Planner

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-black?logo=vercel&logoColor=white)](https://campaign-budget-planners.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Split a marketing budget across channels and project conversions, revenue, ROAS, CPA, and profit — entirely in the browser.

## Live demo

**https://campaign-budget-planners.vercel.app/**

![Campaign Budget Planner screenshot](docs/screenshot.png)

![Methodology screenshot](docs/screenshot-methodology.png)

## Pitch

Campaign Budget Planner is a portfolio-quality Next.js app for media planning. You enter a budget and channel assumptions, see diminishing-return projections instantly, optimize the mix for conversions, revenue, or profit, compare up to three saved plans, and share the whole plan as a URL.

No backend. No database. Plans live in `localStorage` and in a compact share link.

## Features

- Budget input and a channel editor: add, remove, enable/disable, edit assumptions, spend sliders, and lock a channel so the optimizer skips it
- Presets for Google Search Ads, Meta Ads, TikTok Ads, Email, Influencer, and SEO/Content — **example values, replace with your own data**
- Results table per channel and for the total, plus summary cards for revenue, ROAS, CPA, and profit
- Charts: spend split, revenue by channel, ROAS by channel, a response curve per channel, and the low / expected / high range
- Optimize with an objective selector and a before/after comparison
- Compare up to 3 saved plans side by side
- Share link that encodes the plan with lz-string and restores it after Zod validation
- CSV export of results
- PDF save of the current plan, totals, channel results, scenario range, and assumptions
- `/methodology` page with the formulas in plain language

## How the model works

Each channel has a cost model (`cpm` or `cpc`), conversion rate, value per conversion, saturation scale `k`, and min/max spend.

Linear conversions per dollar at very low spend:

- CPC: `r = (1 / cpc) * conversionRate`
- CPM: `r = (1000 / cpm) * ctr * conversionRate`

Diminishing returns for spend `s`:

- `conversions(s) = r * k * (1 - exp(-s / k))`
- marginal conversions per dollar = `r * exp(-s / k)`
- `revenue = conversions * valuePerConversion`
- `CPA = s / conversions`, `ROAS = revenue / s`, `profit = revenue - s`

The optimizer funds every enabled channel at `minSpend`, then distributes the rest in steps of `budget / 1000` to the unlocked channel with the highest marginal return that is still under `maxSpend`. For profit, it stops when the best marginal profit per dollar is `<= 0` and reports unspent budget. If minimums already exceed the budget, it returns a validation error.

Scenarios:

- Low: conversion rate `* 0.8`, cost `* 1.2`
- Expected: as entered
- High: conversion rate `* 1.2`, cost `* 0.8`

This is a scenario model, not a prediction.

## Architecture

```mermaid
flowchart LR
  UI[Planner UI] --> Validate[Zod + engine validation]
  Validate --> Engine[src/lib/engine]
  Engine --> Results[Metrics, optimizer, scenarios]
  UI --> Storage[localStorage]
  UI --> URL[lz-string share link]
  UI --> CSV[CSV export]
  UI --> PDF[PDF save]
```

- `src/lib/engine/` — pure TypeScript math, no React or browser APIs
- `src/lib/types.ts` — shared types
- `src/lib/schema.ts` — Zod validation for external input
- `src/components/` — client UI
- Rounding happens only in `src/lib/format.ts`

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:8100](http://localhost:8100).

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run format
```

## Deploy on Vercel

Import the GitHub repo in Vercel. Framework: Next.js. Build command: `npm run build`. No environment variables are required.

## Assumptions

- Currency is USD and the planning horizon is whatever period the budget covers.
- Impressions (CPM) and clicks stay linear with spend. Conversions use the saturation curve, so implied conversion rate falls as spend rises.
- CTR is required for CPM channels and stored on every channel for editing.
- CPC and CPM channels both keep unused cost fields so switching models does not wipe prior values.
- Scenario conversion rates are clamped to `[0, 1]` after multipliers.
- Locked channels keep their current spend; that spend must sit between min and max.
- Disabled channels contribute zero spend and zero results.
- Preset numbers are illustrative examples, not industry benchmarks.
- Share links and localStorage are convenience features, not a secure vault. Anyone with the link can read the plan.
- `localStorage` reads and writes are wrapped in try/catch and ignored if the browser blocks storage.

## Roadmap

- **Month 1:** monthly phasing of the same budget across a flight calendar
- **Month 2:** break-even and payback views from contribution margin
- **Month 3:** optional cloud save for teams
- **Month 4:** monthly notes on the saved PDF for stakeholder reviews

## License

MIT
