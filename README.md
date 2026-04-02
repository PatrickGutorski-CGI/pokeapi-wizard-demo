# Pokemon Wizard Monorepo

Monorepo with:

- `apps/web`: Vite + React + TanStack Router + TanStack Query + Axios + Zustand/Immer + Zod + shadcn/ui + Storybook
- `apps/api`: Bun + Hono + TypeScript typed API layer over PokeAPI
- `packages/shared`: shared Zod schemas and TypeScript contracts

## Requirements

- Node.js 22+
- npm 10+
- Bun 1.3+

## Install

```bash
npm install
```

## Run

Run API (Terminal 1):

```bash
npm run dev:api
```

`dev:api` runs with `NODE_ENV=development` and uses a Bun TLS bypass for upstream
PokeAPI requests (`rejectUnauthorized=false`) to work around local corporate/MITM
certificate chains. Production start keeps strict TLS validation.

Run frontend (Terminal 2):

```bash
npm run dev:web
```

Frontend defaults to `http://localhost:5173` and API to `http://localhost:3001`.

## Scripts

```bash
npm run test
npm run typecheck
npm run build
npm run test:e2e
npm run storybook
npm run chromatic
npm run cypress:open
```

## Cypress E2E tests

- E2E tests run against the frontend with deterministic `cy.intercept` API mocks.
- No Bun API server is required for the Cypress suite.
- Local run:
  - `npm run test:e2e`
  - `npm run cypress:open`

## Chromatic visual tests

- Required secret/env var: `CHROMATIC_PROJECT_TOKEN`
- Local run: `npm run chromatic -w @pokemon-wizard/web`
- CI: GitHub Actions runs Chromatic on pull requests and blocks merge (with branch protection) until visual changes are reviewed/accepted in Chromatic.
