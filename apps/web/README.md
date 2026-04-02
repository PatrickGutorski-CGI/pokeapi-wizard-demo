# Web App

Pokemon Wizard frontend built with Vite + React + TanStack Router.

## Architecture

This app follows a feature-first structure inspired by Bulletproof React:

- `src/app`: application composition (router and route shells)
- `src/features/pokemon-filters`: Step 1 domain (filters, search, selection)
- `src/features/pokemon-details`: Step 2 domain (details view/query)
- `src/features/wizard-flow`: cross-step flow state/navigation
- `src/shared`: reusable UI primitives, shared libs, and i18n setup

## Main Routes

- `/wizard/step-1`: filter builder + Pokemon selection
- `/wizard/step-2`: selected Pokemon details

## Checks

```bash
npm run lint -w @pokemon-wizard/web
npm run typecheck -w @pokemon-wizard/web
npm run test -w @pokemon-wizard/web
npm run test:e2e -w @pokemon-wizard/web
npm run build -w @pokemon-wizard/web
```

## Cypress E2E

```bash
npm run test:e2e -w @pokemon-wizard/web
npm run cypress:open -w @pokemon-wizard/web
```

The Cypress wizard workflow suite uses `cy.intercept` mocks for API responses,
so it does not require the Bun API process to be running.

## Storybook

```bash
npm run storybook -w @pokemon-wizard/web
```

- `Wizard/Pages/*`: integration-like wizard page stories using harness/MSW-backed data.
- `Wizard/*`: focused component stories for leaf UI docs and interactions.

## Chromatic visual tests

- Required secret/env var: `CHROMATIC_PROJECT_TOKEN`
- Local run: `npm run chromatic -w @pokemon-wizard/web`
- CI: pull requests run Chromatic and are blocked (with branch protection) until visual changes are reviewed/accepted in Chromatic.
