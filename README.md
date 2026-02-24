# OctoMatch

A small React + Vite memory-match game built with Octodex images.

## Local development

```bash
npm ci
npm run dev
```

## Quality commands

```bash
npm run lint
npm test
npm run test:coverage
npm run test:e2e
npm run build
```

## GitHub Actions workflow structure

- **`ci.yml`**: main CI for push/PR to `main`
  - matrix quality checks on Node 20 and 22 (lint + coverage + Playwright E2E)
  - separate build job on Node 20
- **`reusable-node-quality.yml`**: reusable workflow called by `ci.yml`

The reusable workflow centralizes Node setup/install and always runs lint, coverage tests, and Playwright; coverage reports are uploaded as artifacts per Node version.
