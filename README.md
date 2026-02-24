# OctoMatch

OctoMatch is a small teaching/demo app: a browser-based memory game built with Octodex images.

## What this repo includes

- React + Vite game UI (4x4 matching grid, move counter, reset, win/lose states, health bar, best score)
- Local Octodex gameplay images in `src/assets/images`
- Unit tests (Vitest + Testing Library)
- End-to-end tests (Playwright)
- GitHub Actions CI with reusable workflows and coverage artifacts
- GitHub Pages deployment workflow

## Quick start

```bash
npm ci
npm run dev
```

Open: `http://localhost:5173`

## Leaderboard modes

OctoMatch supports two leaderboard modes selected by the `VITE_LEADERBOARD_MODE` environment variable.

| Mode | Value | Auth | Storage |
|---|---|---|---|
| **Supabase** (default) | `supabase` | GitHub OAuth via Supabase | Supabase `leaderboard` table |
| **Local / Conference** | `local` | Username (manually entered) | `localStorage` |

### Supabase mode (default)

1. Create a Supabase project at <https://supabase.com>.
2. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Run the SQL from `.env.example` to create the `leaderboard` table.
4. Enable GitHub as an OAuth provider in Supabase Auth → Providers.

### Conference / local mode

No external services required. Set `VITE_LEADERBOARD_MODE=local` (or pass it at build time):

```bash
VITE_LEADERBOARD_MODE=local npm run dev
```

Players enter a username in the HUD; scores are stored in the browser's `localStorage`.

## Deployment

This repo deploys to GitHub Pages via `.github/workflows/deploy-pages.yml` on each push to `main` (and manual dispatch).

## Scripts

```bash
npm run lint
npm run test
npm run test:coverage
npm run test:e2e
npm run build
```
