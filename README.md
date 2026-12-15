# SkillSwap — Peer Skill Exchange & Time-Credit Platform

> **Teach one hour. Learn one hour. Keep every credit honest.**

SkillSwap is a peer-to-peer university skill exchange web application where students teach skills they know, earn time credits held in escrow until session completion, and book learning sessions without money.

## Core Modules

1. **Skill Marketplace** — Search by skill title or mentor name, filter by category and difficulty level, sort by credit cost or average rating, and inspect open slots over the next 7 days.
2. **Credit Wallet** — Ledger-backed balance tracking (`10 starting credits + sum of wallet ledger entries`), escrow & platform reserve accounting, reconciliation verification, and CSV ledger export.
3. **Session Booking** — Enforces all booking rules (balance check, slot availability, past-time guard, max 3 active bookings, interval overlap detection, and self-booking prevention).
4. **My Sessions** — View learner bookings, cancel with automated time-based refund policy (`>= 2h`: 100% refund; `< 2h`: 50% rounded down), and submit 1–5 star ratings on completed sessions.
5. **Mentor Desk** — Publish validated skill offers with future slots, review learner bookings chronologically, and complete sessions after their start time to release escrowed credits.
6. **Member Selector** — Switch seamlessly between 5 demo student accounts without authentication, plus **Reset Demo Data** for repeatable demonstrations.

## Tech Stack

- React 19 + TypeScript
- Vite + Tailwind CSS v4
- Lucide Icons
- Browser `localStorage` persistence (no backend or external database required)

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Production Build

```bash
npm run build
```

## Deploy to Vercel via GitHub

1. Push this repository to a GitHub repository.
2. Go to [Vercel](https://vercel.com) and click **Add New Project**, then import your GitHub repository.
3. Keep the default **Vite** framework preset (`Build Command`: `npm run build`, `Output Directory`: `dist`).
4. Click **Deploy** — no environment variables or server configuration are required.
