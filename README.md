# Frictionless UI — SOI Investment Allocator (frontend)

React + TypeScript + Vite + Tailwind. A clean, single-page tool that walks you
from “here’s my budget” to “here’s how to split it” using the Score of
Investibility (SOI) algorithm served by [`frictionless-api`](../frictionless-api).

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
```

> The backend must be running on `http://localhost:3001` first. Vite proxies
> `/api/*` to it (see `vite.config.ts`), so there are no CORS issues in dev.

Build for production: `npm run build` → static assets in `dist/`.

## The flow

1. **Budget gate** — on load you see one field: how much you’re investing.
   Nothing else unlocks until a valid amount is entered. (Remembered in
   `localStorage` for next time.)
2. **Build your universe** — search any stock, ETF, or fund by ticker and click
   **Add**. Only symbols Yahoo can resolve are added; anything invalid shows an
   inline error. Unknown ticker → “not a recognized ticker”; data busy →
   “try again in a moment”. Each row shows type, expense ratio, beta, and the
   long-term return with a badge for how it was sourced (10Y trailing / computed
   from N years of prices / proxy override / no data).
3. **Process gate** — the **Process** button stays grayed out, with a message
   telling you how many more you need, until you’ve added at least **3**
   instruments. At 3+ it enables.
4. **Results** — allocation table (ER, return, β, SOI, weight, dollar amount),
   a dollars-by-instrument donut, a summary strip, and a collapsible list of any
   instruments excluded by the screen, each with its reason.

A footer disclaimer makes clear these are planning figures, not financial advice.

## Tech

- React 18 functional components + hooks (no Redux)
- Axios against the `/api` proxy (`src/api.ts`)
- Recharts donut (`src/components/Results.tsx`)
- Tailwind CSS v3; professional navy/indigo palette; subtle fade-in only
