# Landit

> Track job applications, interview stages, and compare offers in one place.

Landit is a React single-page application for organizing a job search. It lets authenticated users keep a CV profile, capture and manage job applications, record interviews and offers, and compare compensation details. The interface supports English and Arabic, including RTL layout.

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Prerequisites](#prerequisites)
4. [Getting Started](#getting-started)
5. [Environment Variables](#environment-variables)
6. [Available Scripts](#available-scripts)
7. [Project Structure](#project-structure)
8. [Architecture & Conventions](#architecture--conventions)
9. [State Management & Data Fetching](#state-management--data-fetching)
10. [Routing](#routing)
11. [Styling & Design System](#styling--design-system)
12. [Code Quality](#code-quality)
13. [Build & Deployment](#build--deployment)
14. [Performance & Accessibility](#performance--accessibility)
15. [Browser Support](#browser-support)
16. [Contributing](#contributing)
17. [Troubleshooting](#troubleshooting)
18. [License & Credits](#license--credits)

## Overview

Landit provides a single workspace for a candidate's job-search pipeline:

- Save and manage job opportunities.
- Search jobs across stages and see matching counts for each stage.
- Move applications through saved, applied, interview, and offer stages.
- Log interviews and offers against a job.
- Compare offers and compensation details.
- Store and edit CV content.
- Sign in with Supabase-supported OAuth providers or the configured recruiter demo account.
- Switch between English and Arabic with RTL support.

The project is an actively developed SPA. Supabase is optional at startup for limited local UI work, but it is required for authenticated and persisted application data.

## Tech Stack

- React 19 with TypeScript 5.9.
- Vite 8 for development and production builds.
- TanStack Router for file-based routing and TanStack Query for server-state caching.
- TanStack Form and Zod for form state and validation.
- Supabase JavaScript client for authentication and database access.
- Tailwind CSS 4, shadcn/ui primitives, Base UI, and `class-variance-authority` for the UI system.
- i18next and react-i18next for English and Arabic translations.
- ESLint, Prettier, Husky, and lint-staged for code quality.

## Prerequisites

- Node.js 22.19 or newer.
- pnpm 12.26 or newer.
- A Supabase project for authentication and persisted data. The app can start without Supabase variables for limited local UI work.

## Getting Started

1. Clone this repository and enter the project directory.
2. Copy `.env.example` to `.env.local`.
3. Fill in the Supabase and, if needed, recruiter demo variables described below.
4. Install dependencies:

   ```bash
   pnpm install
   ```

5. Start the development server:

   ```bash
   pnpm dev
   ```

6. Open [http://localhost:5173](http://localhost:5173).

For OAuth login, configure the provider in Supabase Authentication and add both the local callback URL and the deployed callback URL in Supabase's URL Configuration.

## Environment Variables

Create `.env.local` from `.env.example`. Vite exposes variables beginning with `VITE_` to browser code, so none of these values may contain secrets such as a Supabase service-role key.

| Variable                        | Required                      | Description                                         | Default |
| ------------------------------- | ----------------------------- | --------------------------------------------------- | ------- |
| `VITE_SUPABASE_URL`             | For Supabase features         | Supabase project URL.                               | Empty   |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | With `VITE_SUPABASE_URL`      | Supabase publishable/anonymous client key.          | Empty   |
| `VITE_RECRUITER_DEMO_EMAIL`     | Only for recruiter demo login | Email used by the recruiter demo sign-in action.    | Empty   |
| `VITE_RECRUITER_DEMO_PASSWORD`  | Only for recruiter demo login | Password used by the recruiter demo sign-in action. | Empty   |

The application validates these values with Zod. The two Supabase variables must either both be set or both be empty.

## Available Scripts

| Command          | Purpose                                                  |
| ---------------- | -------------------------------------------------------- |
| `pnpm dev`       | Start Vite in development mode on port 5173.             |
| `pnpm build`     | Type-check and create the production bundle in `dist/`.  |
| `pnpm preview`   | Preview the production bundle locally.                   |
| `pnpm lint`      | Run ESLint across the repository.                        |
| `pnpm typecheck` | Run the TypeScript project build without emitting files. |
| `pnpm format`    | Format the repository with Prettier.                     |

## Project Structure

```text
landit/
├── public/                 # Static assets served unchanged
├── src/
│   ├── app/                # Application entry point, providers, and route definitions
│   ├── entities/           # Domain models and queries, including jobs
│   ├── features/           # User actions such as adding, editing, deleting, and logging data
│   ├── pages/              # Route-level screens and page-specific models
│   ├── widgets/            # Composed application sections such as the authenticated layout
│   ├── shared/api/         # Supabase and authentication access
│   ├── shared/config/      # Environment, navigation, theme, and i18n configuration
│   ├── shared/hooks/       # Reusable hooks
│   ├── shared/lib/         # Cross-cutting utilities and error handling
│   └── shared/ui/          # Reusable UI primitives and components
├── docs/specs/             # Product and page specifications
├── scripts/                # Project maintenance scripts
├── index.html              # Vite HTML entry point
├── vite.config.ts          # Vite, Tailwind, and TanStack Router configuration
├── eslint.config.js        # ESLint configuration
├── tsconfig*.json          # TypeScript project configuration
├── components.json         # shadcn/ui configuration
├── vercel.json             # SPA rewrite configuration for Vercel
└── package.json            # Dependencies and scripts
```

The source follows Feature-Sliced Design: routes compose pages, pages compose features and widgets, and lower layers provide entities and shared infrastructure. Put new route composition in `src/app`, route-level UI in `src/pages`, user actions in `src/features`, domain data in `src/entities`, and reusable infrastructure in `src/shared`.

## Architecture & Conventions

- Route files in `src/app/routes` stay thin and delegate rendering to pages or widgets.
- Imports should point toward lower FSD layers; lower layers must not import from higher layers.
- UI primitives live in `src/shared/ui` and are based on the configured shadcn/Base UI approach.
- Runtime environment values are read through `src/shared/config/env.ts` and validated with Zod.
- External and Supabase errors are normalized through the shared error utilities before user-facing reporting.
- Use translation keys for user-facing text. English and Arabic locale files live in `src/shared/config/i18n/locales`.
- Use logical layout utilities for RTL-compatible spacing and alignment.

## State Management & Data Fetching

TanStack Query owns server state and caches Supabase-backed jobs, profiles, CVs, interviews, and offers. The shared query client uses a 30-second stale time, refetches on window focus, and retries only normalized retryable failures up to two times. Mutations invalidate or update related query data through feature and entity query modules.

The jobs route stores its search term in the `q` search parameter. Non-empty searches filter `search_all_fields` in Supabase across all stages and closed jobs, fetch matches in batches, then filter the selected stage or Closed view, calculate badge counts, and paginate on the client. Without a search term, the jobs query keeps its server-side stage filtering and pagination.

TanStack Form manages complex form state, while Zod schemas validate form input and route search parameters. React local state is used for short-lived UI state; persistent domain data belongs in Supabase and is accessed through the API/query modules rather than directly from page components.

## Routing

TanStack Router generates `src/app/routeTree.gen.ts` from `src/app/routes`. The main route groups are:

| Path                         | Purpose             | Access                                                                     |
| ---------------------------- | ------------------- | -------------------------------------------------------------------------- |
| `/`                          | Landing page        | Public; signed-in users redirect to `/jobs`                                |
| `/login`                     | Authentication      | Public; signed-in users redirect to the requested destination or dashboard |
| `/log-cv`                    | Initial CV capture  | Authenticated users without a completed CV                                 |
| `/dashboard`                 | Job-search overview | Authenticated users with a completed CV                                    |
| `/jobs`                      | Job list and search | Authenticated users                                                        |
| `/jobs/new`                  | Add a job           | Authenticated users                                                        |
| `/jobs/:jobId`               | Job details         | Authenticated users                                                        |
| `/jobs/:jobId/apply`         | Apply workflow      | Authenticated users; saved jobs only                                       |
| `/jobs/:jobId/log-interview` | Record an interview | Authenticated users; applied jobs only                                     |
| `/jobs/:jobId/log-offer`     | Record an offer     | Authenticated users; interview-stage jobs only                             |
| `/interviews`                | Interview list      | Authenticated users                                                        |
| `/offer-comp`                | Offer comparison    | Authenticated users                                                        |
| `/cv` and `/edit-cv`         | View or edit CV     | Authenticated users                                                        |
| `/settings`                  | User settings       | Authenticated users                                                        |

The jobs route validates `stage` (default `saved`), optional `view=closed`, optional `q`, and pagination through `offset` (default `0`) and `limit` (default `10`). For example, `/jobs?stage=applied&q=frontend` searches all matching jobs while showing the Applied stage.

The authenticated route guard redirects unauthenticated users to login and sends users without a completed CV to `/log-cv`. Route loaders use the query client to fetch job data before rendering detail workflows.

## Styling & Design System

Tailwind CSS 4 is integrated through Vite. Shared design tokens, typography, dark-mode values, and global styles are defined in `src/index.css`. The project uses Geist, Inter, Cairo, and JetBrains Mono font packages. Reusable controls are kept in `src/shared/ui`, with shadcn configuration in `components.json`.

Jobs search uses the shared primary and muted color tokens to distinguish stages with matches from stages with none, while keeping the active tab style and shared control radius.

Translations are provided for English (`en`) and Arabic (`ar`). Changing language updates the document language and direction and persists the selection in local storage.

## Code Quality

Run `pnpm lint`, `pnpm typecheck`, and `pnpm build` before submitting changes. Pre-commit Husky hooks run `lint-staged`, which applies ESLint and Prettier to staged files. The pre-push hook runs TypeScript checking. Formatting is configured through `.prettierrc` and `.prettierignore`.

## Build & Deployment

`pnpm build` writes the Vite production bundle to `dist/`. The repository includes `vercel.json`, which rewrites non-asset requests to `/index.html` so TanStack Router can handle client-side routes after deployment. Configure the four `VITE_` variables in the deployment environment and configure Supabase OAuth redirect URLs for the deployed origin.

No CI workflow is included in the repository; run the local lint, typecheck, and build commands as the release gate.

## Performance & Accessibility

The app uses route-aware loading through TanStack Router and cached server state through TanStack Query. Forms and interactive controls use shared labeled UI components, validation feedback, keyboard-accessible primitives, and visible focus styles. Jobs search is debounced by 400 ms, supports the `⌘K`/`Ctrl+K` focus shortcut and Escape-to-clear, and keeps the page header and pagination visible while results load. Both LTR and RTL layouts are supported. Keep new components within the shared design system and preserve the existing translation and accessibility patterns.

## Browser Support

No explicit Browserslist configuration is present. The app follows Vite's modern browser target and requires a browser with support for the APIs used by React 19, ES2022 output, CSS custom properties, and modern module loading. Validate production behavior in current Chrome, Firefox, Safari, and Edge releases.

## Contributing

Create a focused branch, keep changes within the FSD boundaries above, and update both locale files when adding user-facing text. Before opening a pull request, run `pnpm lint`, `pnpm typecheck`, and `pnpm build`. Include relevant UI states and error handling in the change description.

## Troubleshooting

### The app reports that Supabase variables must be set together

Set both `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, or leave both empty for local UI work. Restart Vite after changing environment files.

### OAuth login returns to the wrong location

Confirm that the callback URL for the local or deployed origin is registered in Supabase Authentication → URL Configuration and that the provider is enabled.

### A deployed nested route returns 404

Confirm that the deployment is using the repository's `vercel.json` rewrite and that `dist/` is the build output being served.

## License & Credits

Landit is released under the [MIT License](LICENSE). Copyright © 2026 Youssef Ashraf. The project uses React, Vite, TanStack, Supabase, Tailwind CSS, shadcn/ui, i18next, Zod, and the other packages listed in `package.json`.
