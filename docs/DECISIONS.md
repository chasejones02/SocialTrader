# Decision log & open questions

Append-only. To change a decision, add a new entry that supersedes the old one (mark the old one `Superseded by D-xxx`). Keep each entry ≤ 6 lines.

## Decisions

| ID | Date | Decision | Why | Status |
| --- | --- | --- | --- | --- |
| D-001 | 2026-12-15 | Supabase-only backend: RLS + Postgres RPCs, no custom API server; Edge Functions only for secrets/webhooks | Fastest path to MVP, least infra; matches team experience | Accepted |
| D-002 | 2026-12-15 | Location = city label + point snapped to a 0.02° grid (~2 km), fuzzed on client and in DB; others see distance bands only | Safety for a location-based product; enough precision for radius search | Accepted |
| D-003 | 2026-12-15 | npm + Node 24 (`.nvmrc`), exact-pinned dependency versions | Already installed; simplest CI | Accepted |
| D-004 | 2026-12-15 | TypeScript pinned to 6.0.x | typescript-eslint 8.76 supports `<6.1`; TS 7 later | Accepted — revisit when typescript-eslint supports TS 7 |
| D-005 | 2026-12-15 | Feature-folder layout; only `features/*/api.ts` touches Supabase; api returns `Result<T>` | Testability, single data-access boundary (ESLint enforced) | Accepted |
| D-006 | 2026-12-15 | Zod 4 for input validation, mirrored by SQL CHECK constraints | One schema for types + validation | Accepted |
| D-007 | 2026-12-15 | First feature = auth + onboarding profile (F1) | Everything else depends on it | Accepted |
| D-008 | 2026-12-15 | Playwright, MapLibre, PostHog, Sentry deferred until the roadmap item that needs them | Keep scaffold lean | Accepted |
| D-009 | 2026-12-15 | MVP is networking-only: no feed, signals, brokerage integrations | Differentiate on discovery + relationships, not content | Accepted |
| D-010 | 2026-12-15 | Use a hosted Supabase project for development instead of the local Docker stack; migrations applied with `npx supabase db push --remote` | Laptop has ~12 GB free disk; Docker + Supabase images would take ~6–8 GB | Accepted — revisit if disk is freed or DB resets become frequent |
| D-011 | 2026-12-16 | Design system "Ledger": warm paper + ink, signal green / brass accents; Instrument Serif + Geist + Geist Mono; tokens in `src/index.css` `@theme`, primitives in `src/components/ui`; no UI library dependency | Credible, distinctive fintech look without generic SaaS styling; zero new npm deps | Superseded by D-016 |
| D-012 | 2026-12-16 | Pluggable data sources: `VITE_DATA_SOURCE=mock\|supabase`, default mock in dev and supabase in production; features expose a source interface; mock data clearly labelled + on-screen banner | Discovery is empty until real users exist; lets UI be built/tested now and swapped to real data with no UI changes | Accepted |
| D-013 | 2026-12-16 | Compatibility scoring implemented in SQL (`discover_traders`) and mirrored in TS (`scoring.ts`); one `security definer` RPC serves both list and single-trader views | Server is the source of truth and never exposes coordinates; TS mirror powers mock data and "why you match" | Accepted |
| D-014 | 2026-12-16 | Waitlist writes only through `join_waitlist` (definer, idempotent, generic errors); table has RLS with no policies | Prevents email enumeration and scraping from the anon key | Accepted |
| D-015 | 2026-12-16 | Hidden-location viewers get no distance-based matching (only remote) | Symmetry: you can't see who is near you while hiding where you are | Accepted |
| D-016 | 2026-12-16 | Redesign to "Echo": Swiss / luxury-brutalist monochrome; Syne display + Instrument Serif italic accents + Geist; stacked "echo" type as the signature; rectangular uppercase buttons; no color accents | Owner-provided reference direction; typography-led look is more distinctive and editorial than Ledger | Accepted, see docs/DESIGN.md |
| D-017 | 2026-12-16 | The final product is a native mobile app (React Native / Expo). The web app validates the product first; all work must stay mobile-compatible: platform-agnostic logic, mobile-first UI, rules enforced in Postgres | Owner direction; avoids a rewrite when going native | Accepted, see AGENTS.md section 5 |

## Open questions

| ID | Question | Blocks | Owner | Status |
| --- | --- | --- | --- | --- |
| Q-001 | City → coordinates for users who decline browser geolocation: geocoding provider (Mapbox, Nominatim, static city list)? Today they must choose "city only" or "hidden". | F1 polish, F3 | — | Open |
| Q-002 | Email confirmation required in production? (local config has it off) | F1 launch | — | Open |
| Q-003 | Minimum age 18 — attestation checkbox only, or stronger? | Public launch | — | Open |
| Q-004 | Which 1–3 launch cities, and what waitlist threshold triggers a city launch? | Phase 1 launch | — | Open |
| Q-005 | Compatibility weights (proximity 30 / markets 20 / style 15 / goals 15 / experience 10 / availability 10) — validate with first users | F3 | — | Open |
| Q-006 | Final brand name + domain + trademark check | Landing page, launch | — | Open |
| Q-007 | Analytics consent model (cookie banner vs. cookieless PostHog) | F7 | — | Open |
| Q-008 | Supabase local stack on this machine (Docker not installed) | F1 verification | — | Resolved by D-010 |
