# OctoMatch by OctoGames

OctoMatch is a small teaching/demo app from **OctoGames**, a company developing GitHub-based games.
This game is a browser-based memory challenge built with Octodex images.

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
