# Roadmap

The single place for **what we're building, in what order, and where it stands**. Vision lives in [PROJECT.md](PROJECT.md); scope + acceptance criteria in [docs/PRD.md](docs/PRD.md); the reasons behind changes in [docs/DECISIONS.md](docs/DECISIONS.md).

**Legend:** ⬜ Not started · 🟨 In progress · 🟦 Built, awaiting verification · ✅ Done · ⏸ Deferred · ❌ Dropped

---

## Rules of the road

1. **One thing at a time.** At most one feature 🟨 per contributor. Finish or explicitly pause (⏸) before starting another.
2. **Done means done.** A feature is ✅ only when it meets the [Definition of Done](AGENTS.md#6-definition-of-done-for-a-feature): acceptance criteria met, tests for success + error paths, `npm run check` + CI green, migrations verified against a local Supabase, docs updated, merged to `main`.
3. **Phases are gated.** Don't start a later phase's work until the current phase's **exit criteria** are met, unless a decision entry (D-xxx) waives it with a reason.
4. **Scope changes go through the decision log.** New ideas go to the **Parking lot** below. Moving anything into the current phase, or anything in PRD "Out of scope" into scope, needs a D-xxx entry and a PRD update.
5. **Evidence beats opinion.** Proposed numbers (weights, targets, prices) are hypotheses until real usage data confirms them. When data arrives, update the number and log what changed.
6. **Protect the core journey.** Every feature must strengthen *discover → connect → build a relationship → build community*. If it doesn't, it waits.
7. **Density first.** Launch city by city. A city opens only when its waitlist reaches the launch threshold (Q-004). Remote matching must always give a new user at least one useful match.
8. **Safety ships with the feature.** Any feature that lets users reach each other ships with block/report coverage and RLS, not after.
9. **Update as you go.** Every PR that changes status edits this file and adds a line to the **Changelog**. Review the whole roadmap at each milestone end and at least every two weeks.
10. **Build for the phone.** The final product is a native mobile app (D-017). Every feature must work well at 360–390px and keep its logic reusable from React Native. Web-only shortcuts need a decision entry.
11. **Agents may** tick tasks they completed and move statuses with evidence. **Agents may not** reorder phases, add or remove features, or change exit criteria without the owner's approval.

---

## Phase 1 — MVP: discover & connect (months 0–3)

**Goal:** a trader in a launch city can sign up, find compatible traders nearby (or remotely), connect, and chat, safely.

**Exit criteria (all required):**
- [ ] F0–F7 ✅
- [ ] ≥ 1 launch city with ≥ 100 onboarded users
- [ ] Activation (onboarded + ≥ 1 connection request in 7 days) ≥ 40%
- [ ] ≥ 25% of onboarded users have ≥ 1 accepted connection
- [ ] No open P0 safety/privacy bugs

| ID | Feature | Status | Notes |
| --- | --- | --- | --- |
| S0 | Project scaffold: docs, tooling, CI, smoke test | ✅ | Vite/React/TS/Tailwind/Vitest/ESLint, GitHub Actions |
| F1 | Auth + onboarding profile | ✅ | 85 unit tests green; migration applied to hosted Supabase; sign-up → onboarding → /app verified manually; location stored rounded to 0.02° |
| S1 | Design system "Echo" (replaced "Ledger", D-016): tokens, typography, UI primitives, app shell (mobile tab bar) | ✅ | [docs/DESIGN.md](docs/DESIGN.md); all screens restyled; checked via screenshots at 1440px and 390px |
| F0 | Landing page + waitlist (email + city) | 🟦 | Landing, privacy story, radar hero, waitlist form + `join_waitlist` RPC applied to dev DB. **Pending:** submit a real signup from the browser and confirm the row in Table Editor |
| F2 | Profile view / edit / delete account | 🟨 | Read-only own profile + sign out done (`/profile`). Edit + delete account to do |
| F3 | Discovery: radius + filters + compatibility ranking + remote fallback | 🟦 | UI, scoring, mock source, `discover_traders` RPC applied + linted; SQL helpers verified against TS. **Pending:** test with 2+ real accounts (`VITE_DATA_SOURCE=supabase`); Q-001 still open; block exclusion waits on F6 |
| F4 | Connections: request with intro, accept/decline, list | ⬜ | |
| F5 | 1:1 messaging (Realtime) + unread counts | ⬜ | |
| F6 | Safety: block, report, admin queue, suspend | ⬜ | Must land before public launch |
| F7 | Product analytics (PostHog) + error monitoring (Sentry) | ⬜ | Needs Q-007; dependency approval |
| T1 | E2E tests (Playwright) for core journey | ⬜ | Dependency approval |
| T2 | Code-split bundle (currently ~197 kB gzip single chunk) | ⬜ | Lazy-load landing vs app routes |

### Current milestone plan (MVP foundation, started 2026-12-16)

Small, testable steps. Each ends with `npm run check` green and docs updated.

| # | Milestone | Status |
| --- | --- | --- |
| M1 | Design system + app shell + restyle auth/onboarding (S1) | ✅ |
| M2 | Landing page + waitlist (F0) | 🟦 verify in browser |
| M3 | Discovery data layer: scoring, mock source, `discover_traders` RPC (F3) | 🟦 verify with real accounts |
| M4 | Discovery UI: filters, cards, trader detail, own profile (F3/F2) | 🟦 verify on a phone |
| M5 | Profile edit + delete account (F2) | ⬜ next |
| M6 | Connections (F4) → messaging (F5) → safety (F6) | ⬜ |

## Phase 2 — Community building (months 3–6)

**Exit criteria:** ≥ 3 active cities; 30-day retention ≥ 20%; ≥ 10 active local groups.

| ID | Feature | Status |
| --- | --- | --- |
| P2-1 | Interactive map of nearby traders (MapLibre, banded/clustered, never exact) | ⬜ |
| P2-2 | Local groups (city/market based) | ⬜ |
| P2-3 | Accountability partners: pairing, weekly check-ins, streaks | ⬜ |
| P2-4 | Compatibility v2: tune weights on real accept/reply data | ⬜ |
| P2-5 | Community events & meetups (RSVP, organizer role) | ⬜ |
| P2-6 | Referrals & invites | ⬜ |

## Phase 3 — Growth & monetization (months 6–12)

**Exit criteria:** paying conversion ≥ 3% of MAU; positive unit economics in launch cities.

| ID | Feature | Status |
| --- | --- | --- |
| P3-1 | Premium networking tier (advanced filters, more intros, travel mode) | ⬜ |
| P3-2 | Virtual trading rooms / co-working sessions | ⬜ |
| P3-3 | Community organizer tools (paid) | ⬜ |
| P3-4 | Retention loops (digest emails, nudges) | ⬜ |
| P3-5 | Geographic expansion playbook | ⬜ |

## Phase 4 — Established trader network (months 12–36)

| ID | Feature | Status |
| --- | --- | --- |
| P4-1 | Native mobile apps (React Native / Expo) | ⬜ |
| P4-2 | Trading journal integrations | ⬜ |
| P4-3 | Partnerships (education, local venues, events) | ⬜ |
| P4-4 | Mature local communities with leaders | ⬜ |

---

## Parking lot (ideas not yet scheduled)

- OAuth sign-in (Google/Apple)
- Verified-trader badges (without exposing P&L)
- "Travel mode" — discover traders in a city you're visiting
- Weekly "people you should meet" email

## Changelog

| Date | Change |
| --- | --- |
| 2026-12-15 | Roadmap created. S0 ✅. F1 built (🟦), awaiting local DB verification. |
| 2026-12-15 | F1 ✅ verified end to end against hosted Supabase dev project (D-010). |
| 2026-12-16 | S1 ✅ design system. F0 + F3 built (🟦) with migrations on the dev DB; discovery runs on labelled mock data in dev (D-012). F2 started (own profile view). |
| 2026-12-16 | Redesign to "Echo" (D-016): monochrome Swiss/brutalist, echo typography; landing rebuilt editorially; radar visual removed. |
