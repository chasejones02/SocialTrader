# AGENTS.md — rules for AI coding agents in this repo

These are standing instructions. Read this file, [docs/PRD.md](docs/PRD.md), and [ROADMAP.md](ROADMAP.md) before starting any task. For UI work also read [docs/DESIGN.md](docs/DESIGN.md). If this file conflicts with a one-off prompt, ask before deviating.

## 1. Tech stack (versions are pinned — do not upgrade without approval)

| Area | Technology | Version / constraint |
| --- | --- | --- |
| Runtime | Node.js | `>=22.22`, CI uses Node 24 (`.nvmrc`). jsdom wants `>=24.15` |
| Package manager | npm | lockfile `package-lock.json` is committed; use `npm ci` in CI |
| Language | TypeScript | **6.0.x** (`typescript-eslint` 8 does not support TS 7 yet) — `strict`, `noUncheckedIndexedAccess` |
| UI | React | 19.3 |
| Routing | React Router | 8.5 (import from `react-router`, not `react-router-dom`) |
| Build | Vite | 8.4 |
| Styling | Tailwind CSS | 4.3 via `@tailwindcss/vite` (no `tailwind.config.js`; CSS-first config in `src/index.css`) |
| Validation | Zod | 4.x (`z.email()`, `z.url()`, `{ error }` / string messages) |
| Backend | Supabase (Postgres + Auth + Realtime) | `@supabase/supabase-js` 2.x; local stack via Supabase CLI (Docker required) |
| Geo | PostGIS | `extensions` schema; `geography(point, 4326)` |
| Unit tests | Vitest 5 + Testing Library + jsdom | |
| Lint | ESLint 10 flat config + typescript-eslint | |
| Planned (not installed) | MapLibre, PostHog, Sentry, Playwright | Add only when the roadmap item that needs them starts — with approval |

## 2. Commands (run from repo root)

| Task | Command |
| --- | --- |
| Install | `npm install` |
| Dev server | `npm run dev` → http://localhost:5173 |
| **All checks (run before finishing any task)** | `npm run check` (lint + typecheck + tests) |
| Unit tests | `npm test` (watch: `npm run test:watch`; one file: `npx vitest run path/to/file.test.ts`) |
| Lint | `npm run lint` |
| Typecheck | `npm run typecheck` |
| Production build | `npm run build` |
| Apply migrations (hosted dev, D-010) | `npx supabase db push --remote` (dry run: add `--dry-run`) |
| Read-only SQL check | `npx supabase db query --remote --read-only -o table "select …"` |
| Local Supabase (needs Docker) | `npm run db:start` / `npm run db:reset` / `npm run db:stop` |

## 3. Architecture rules

```
src/
  app/            App shell + route table (routes.tsx is the single source of URLs)
  pages/          Thin route components: layout + compose feature components. No data access.
  features/<x>/   Everything for one feature:
    api.ts          The ONLY place that calls Supabase. Returns Result<T>, never throws.
    schemas.ts      Zod schemas for all user input.
    constants.ts    Allowed enum values (mirrored by SQL CHECK constraints).
    types.ts        Row types (snake_case) + domain types (camelCase).
    *.tsx           Components / route guards; call api.ts, never Supabase directly.
    *.test.ts(x)    Co-located tests.
  components/ui/  Design-system primitives (Button, Field, ChipGroup, …). Use these; don't restyle raw elements.
  components/layout/  AppShell, CenteredShell.
  lib/            Cross-feature pure utilities (env, supabase client, location, result, validation, cx).
  test/           Test setup only.
supabase/migrations/  Timestamped SQL. Schema, RLS, RPCs. Never edit an applied migration — add a new one.
docs/             PRD, architecture, decision log.
```

1. **Supabase-only backend.** No custom API server. Security is enforced by Row Level Security on every table; multi-step or privileged logic goes in Postgres functions (RPC). Use Edge Functions only for third-party secrets or webhooks, and record that in [docs/DECISIONS.md](docs/DECISIONS.md).
2. **Data access boundary.** Only `src/features/*/api.ts` may call `getSupabase()`. ESLint blocks value imports of `@supabase/supabase-js` outside `src/lib/supabase.ts` (type imports are allowed).
3. **Result type.** api functions return `Result<T>` from `src/lib/result.ts`; map DB rows to camelCase domain types inside `api.ts`.
4. **Validate twice.** Zod on the client for UX; Postgres CHECK constraints / RPC guards for truth. When you change an allowed value, update `constants.ts`, the Zod schema, a new migration, and tests together.
5. **Location privacy is non-negotiable.** Never store, log, send, or render exact coordinates. Fuzz on the client with `fuzzCoordinates` (`src/lib/location.ts`) and again in Postgres (0.02° grid). Other users see only distance bands (`toDistanceBand`) or city label. Coordinates live only in `profile_locations` (owner-only RLS); discovery must go through a `security definer` RPC that returns bands, never points.
6. **RLS on every new table**, enabled in the same migration that creates it, with explicit `grant`s. Default-deny; write policies for the minimum access needed.
7. **No cross-feature imports of internals.** A feature may import another feature's exported hooks/guards/types (e.g. `useAuth`), not its `api.ts`.
8. **Keep pages thin, components small.** If a component exceeds ~200 lines, split it. Component files export only components (helpers go in a sibling `.ts`, for Fast Refresh).
9. **Design tokens only.** Use the token utilities from `src/index.css` (`bg-paper`, `text-ink-700`, `border-line`, `font-display`, `font-serif`, `font-mono`, `text-echo`). The palette is monochrome; `danger-*` is the only color and is for errors. No raw palette colors or hex values in components. See [docs/DESIGN.md](docs/DESIGN.md).
10. **Data sources.** When a feature needs demo data, add a `source.ts` interface with `supabase` and `mock` implementations, pick via `resolveDataSource()`, keep mock data in one `mock-data.ts` with `mock-` ids, and show a visible demo banner. Never ship mock data as if it were real users.
11. **SQL/TS mirrors.** Scoring (`discovery/scoring.ts` ↔ `discover_traders`), option values (`profile/constants.ts` ↔ CHECK constraints) and the location grid must change together, with tests.

## 4. Guardrails (hard rules)

- **Never modify environment files** (`.env`, `.env.local`, `.env.*`). You may read `.env.example`; changes to it need approval. Never print or commit secrets or keys.
- **Never add, remove, or upgrade a dependency without asking first.** State the package, version, size/why, and alternatives.
- **Write unit tests for every new function and component**, covering the success path and at least one error/edge path. Bug fixes start with a failing test.
- **`npm run check` must pass** before you report a task as done. Report failures honestly with output; never skip, `.only`, or weaken tests to get green.
- **Stay in scope.** Only touch the files/folders the task names. Anything listed under "Out of scope" in [docs/PRD.md](docs/PRD.md) requires explicit approval.
- **Never edit an existing migration** that may have been applied; add a new timestamped one (`supabase/migrations/YYYYMMDDHHMMSS_name.sql`).
- **No destructive git** (force-push, history rewrite, branch deletion) and no commits/pushes unless asked.
- **Don't disable lint rules or TS checks** (`eslint-disable`, `@ts-ignore`, `any`) without a one-line justification comment.

## 5. Mobile compatibility (final product is a mobile app)

The web app is the proving ground; the end product is **native iOS + Android (React Native / Expo)**. Build every feature so it can be ported, not rewritten:

- **Keep logic platform-agnostic.** Everything in `features/*/api.ts`, `schemas.ts`, `constants.ts`, `types.ts`, `scoring.ts`, `source.ts` and `src/lib/*` must be plain TypeScript with no DOM, `window`, `document`, `localStorage` or CSS imports. Pass browser APIs in as parameters (see `requestBrowserLocation(geo)`). These files will be shared with the mobile app.
- **UI stays thin.** Components render and call hooks/api. No business rules in JSX, so screens can be rebuilt in React Native against the same logic.
- **Mobile-first layouts.** Design and test at 360–390px first. Touch targets ≥ 44px; no hover-only interactions; respect safe-area insets; bottom navigation on small screens.
- **Backend is client-agnostic.** All rules live in Postgres (RLS + RPCs), never only in the web client, so a native client gets identical behaviour.
- **Auth and storage.** Use Supabase Auth flows that work in native apps (email/OTP, OAuth with deep links). Don't build features that depend on cookies or browser-only storage.
- **New dependencies:** prefer libraries that work in both React and React Native (Zod, supabase-js) or isolate web-only ones in UI components.

## 6. Definition of done for a feature

1. Acceptance criteria in [docs/PRD.md](docs/PRD.md) are met.
2. Unit tests for success and error cases; `npm run check` green.
3. Migrations include RLS + grants; RPCs validate `auth.uid()`.
4. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) updated if models/interfaces/flows changed.
5. Works at 390px width and keeps logic in platform-agnostic files (section 5).
6. [ROADMAP.md](ROADMAP.md) status updated and a changelog line added; new decisions logged in [docs/DECISIONS.md](docs/DECISIONS.md).
7. Final message includes the exact command to verify the change.

## 7. Conventions

- Tests: co-located `*.test.ts(x)`. Mock Supabase with `vi.mock('@/lib/supabase', ...)` or mock a feature's `./api` module in component tests. Query the DOM by role/label, not class names.
- Naming: components `PascalCase.tsx`, everything else `kebab-case.ts` or `camelCase.ts` matching the export; SQL `snake_case`; RPC params prefixed `p_`.
- Import alias `@/` → `src/`.
- Windows: run commands from the repo root. `vite.config.ts` normalises the drive-letter case (a lowercase `c:` cwd otherwise makes Vitest load twice and fail with "failed to find the current suite").
