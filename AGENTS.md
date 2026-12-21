# Project guide

Vite + React + strict TypeScript SPA using TanStack Router/Query/Form, Supabase, Tailwind, shadcn/ui, and FSD.

Folders: `app` bootstrap/providers, `pages` route-level screens, `widgets` compositions, `features` user actions, `entities` domain models, `shared` UI/lib/config/API.

Rules: keep imports toward lower FSD layers; route files stay thin. Never hand-write a UI primitive: install shadcn components with its CLI. If shadcn lacks one, compose it from shadcn components. No hardcoded colors or UI strings. Use keyboard navigation, labels, visible focus, and sufficient contrast. Never expose Supabase service-role keys; every new table requires RLS.

Commands: `pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`. Run all four checks before finishing. Use TanStack Intent skills for TanStack work, Supabase skills for auth/database, shadcn skill for UI, and Vercel UI/performance/testing skills for frontend quality.
