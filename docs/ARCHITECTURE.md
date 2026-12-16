# Architecture

> Living document. ✅ = implemented, 📝 = planned (shape may change). Update in the same change that alters a model, interface, or flow. Visual system: [DESIGN.md](DESIGN.md).

## Components

```
Browser (React SPA, Vite, Tailwind)
  pages/ ─► features/*/components ─► features/*/source.ts (data boundary) ─► features/*/api.ts ─► supabase-js
                                                         └─► mock-source.ts (labelled demo data)
                                                                     │
                     ┌───────────────────────────────────────────────┤
                     ▼                    ▼                          ▼
              Supabase Auth        PostgREST (tables + RPC)    Realtime (messages, 📝)
                     └──────────────► Postgres + PostGIS (RLS on every table)
```

- No custom server. Authorization = RLS + `auth.uid()` checks inside RPCs; `security definer` RPCs where users must see derived data (distance bands) without reading the underlying rows.
- Hosting: Vercel (static SPA). Supabase: hosted dev project (D-010); staging/prod later.
- Observability (📝): PostHog (product events), Sentry (errors).

## Folder layout

```
src/
  app/            App + routes.tsx (all URLs)
  components/
    ui/           Design-system primitives (Button, Field, ChipGroup, Badge, Avatar, Card, …)
    layout/       AppShell (signed-in), CenteredShell (auth/onboarding)
  pages/          Thin route components
  features/
    auth/         Supabase Auth, AuthProvider, RequireAuth, AuthForm, SignOutButton
    profile/      Onboarding, profile context (RequireProfile provides MyProfileContext), MyProfileView
    discovery/    Scoring, data sources (supabase | mock), hooks, DiscoveryView, TraderDetail
    waitlist/     WaitlistForm + join_waitlist RPC
    landing/      Marketing page content + RadarVisual
  lib/            env, supabase client, location privacy, Result, validation, cx
supabase/migrations/
```

## Data sources (D-012)

- `resolveDataSource()` in `src/lib/env.ts`: optional `VITE_DATA_SOURCE=mock|supabase`. Default: **mock in `npm run dev`**, **supabase in production builds**.
- Features with sparse early data (discovery) expose a `DiscoverySource` interface (`features/discovery/source.ts`) with two implementations: `supabaseDiscoverySource` (RPC) and `mockDiscoverySource` (in-browser, same filtering + scoring rules). Provided via `DiscoverySourceContext`; tests inject fakes.
- Mock data lives only in `features/discovery/mock-data.ts`, uses `mock-` ids, and the UI always shows a "Demo data" banner when it is active.

## Data models

### ✅ `profiles` (one per `auth.users` row)
- `id uuid` PK → `auth.users.id` (cascade delete)
- `display_name` 2–40, `bio` ≤ 280, `city_label` 2–80
- `experience_level` ∈ beginner | intermediate | advanced | professional
- `markets[]`, `strategies[]`, `goals[]` (≥ 1 each), `availability[]`: values constrained by CHECK, mirrored in `src/features/profile/constants.ts`
- `open_to_remote bool`, `location_visibility` ∈ approximate | city | hidden
- `onboarded_at`, `created_at`, `updated_at`
- RLS: authenticated can read onboarded profiles + own; insert/update own only.

### ✅ `profile_locations` (private)
- `profile_id` PK → profiles, `location geography(point,4326)` snapped to 0.02° by trigger, GiST index
- RLS: owner only. Other users reach it only through `discover_traders` (definer), which returns bands, never points.

### ✅ `waitlist`
- `id`, `email` (unique, lower-case, format check), `city_label`, `created_at`
- RLS enabled with **no policies**; all API roles revoked. Writes only via `join_waitlist` (definer). Read from dashboard/service role.

### 📝 Planned
| Table | Key columns | RLS summary |
| --- | --- | --- |
| `connections` | id, requester_id, addressee_id, status (pending/accepted/declined/withdrawn), intro, timestamps; unique pair | parties read; requester inserts; addressee updates status |
| `conversations` | id, connection_id (unique) | parties of accepted connection |
| `messages` | id, conversation_id, sender_id, body ≤ 2000, created_at, read_at | parties read; sender inserts if connected and not blocked |
| `blocks` | blocker_id, blocked_id, created_at | blocker only; excluded in `discover_traders` |
| `reports` | id, reporter_id, target_user_id, message_id?, reason, note, status | reporter inserts; admins read/update |
| `user_roles` | user_id, role (admin/moderator) | admins only |

## Interfaces

### Client api (TypeScript, all return `Result<T>`)
- ✅ `features/auth/api.ts`: `signUp`, `signIn`, `signOut`, `getSession`, `onAuthChange`
- ✅ `features/profile/api.ts`: `getMyProfile(userId)`, `saveOnboardingProfile(input)`
- ✅ `features/waitlist/api.ts`: `joinWaitlist({ email, cityLabel })` (generic error, never reveals existing emails)
- ✅ `features/discovery/api.ts`: `discoverTraders(filters, page)`, `getTrader(id, radiusMiles)`
- 📝 `features/connections/api.ts`: `sendRequest`, `respond`, `withdraw`, `listConnections`
- 📝 `features/messaging/api.ts`: `listConversations`, `listMessages`, `sendMessage`, `subscribeToConversation`, `markRead`
- 📝 `features/safety/api.ts`: `blockUser`, `unblockUser`, `reportUser`

### Postgres RPCs
- ✅ `save_onboarding_profile(...) → profiles`: invoker; upserts profile + location atomically; deletes location when hidden.
- ✅ `join_waitlist(p_email, p_city_label) → void`: definer; idempotent (`on conflict do nothing`); granted to anon.
- ✅ `discover_traders(p_radius_miles ∈ {5,10,25,50}, p_markets, p_experience, p_strategies, p_include_remote, p_trader_id?, p_limit ≤ 51, p_offset) → (id, display_name, bio, city_label, experience_level, markets, strategies, goals, availability, distance_band, is_remote, match_score)`: definer, authenticated only; requires the caller to be onboarded; excludes self; nearby first, then score; never returns coordinates; `distance_band` null for city-only traders. With `p_trader_id` returns one visible trader (profile page).
- ✅ Helpers (immutable SQL): `array_jaccard`, `goals_complement`, `goal_fit`, `experience_fit`, `distance_band`.
- 📝 `send_connection_request(p_addressee, p_intro)`: enforces rate limit + block check.

### Routes
- ✅ Public: `/` landing + waitlist · `/auth` · `*` 404
- ✅ Auth: `/onboarding`
- ✅ Auth + profile, inside `AppShell`: `/discover` · `/traders/:id?r=<radius>` · `/profile` · `/app` → `/discover`
- 📝 `/connections`, `/messages/:conversationId`, `/settings`, `/admin/reports`

## Data flows

**Sign up → onboarding (✅)**
1. `AuthForm` validates with Zod → `signUp` → Supabase Auth (confirmation optional, redirect `/onboarding`).
2. `AuthProvider` subscribes to `onAuthStateChange`; `RequireAuth` gates private routes.
3. `RequireProfile` loads the `profiles` row; missing/not onboarded → `/onboarding`; otherwise provides it via `MyProfileContext`.
4. `OnboardingForm` → `LocationPrivacyFields` gets browser geolocation, **fuzzed immediately** → Zod → `saveOnboardingProfile` → RPC → trigger snaps again → `/discover`.

**Waitlist (✅)**: `WaitlistForm` → Zod → `join_waitlist` RPC → row (or silent no-op if already listed) → confirmation.

**Discovery (✅)**: `DiscoveryView` holds filters → `useDiscovery(viewer, filters)` → `DiscoverySource.discover` →
- supabase: `discover_traders` RPC → PostGIS `st_distance` on private `profile_locations` → classify nearby (≤ radius) vs remote (both open to remote) → score in SQL → rows with `distance_band` only;
- mock: same rules over `MOCK_TRADERS` in the browser.
Cards highlight shared interests (`sharedInterests`, client-side from public profile fields). Page size 20; asks for 21 to detect "more".

**Compatibility score (✅, weights are hypotheses, Q-005)**: nearby = proximity 30 (linear decay to the radius edge) + markets 20 (Jaccard) + style 15 (Jaccard) + goals 15 (Jaccard, or 1 for mentor ↔ learner) + experience 10 (same 1, ±1 0.7, ±2 0.4, ±3 0.2; 1 if mentor ↔ learner) + availability 10 (Jaccard). Remote = the non-proximity sum rescaled to 100. Implemented in SQL (`discover_traders`) and mirrored in `features/discovery/scoring.ts`; rounding is half-up in both.

**Messaging (📝)**: `sendMessage` inserts into `messages` (RLS checks connection + no block) → Realtime `postgres_changes` on `conversation_id` → recipient UI updates and unread count increments.

**Location privacy (✅)**: exact coords exist only in browser memory for one tick → `fuzzCoordinates` (0.02°) → RPC → trigger `ST_SnapToGrid` → stored privately → shown only as `toDistanceBand` / `distance_band()` (<5, <10, <25, <50, 50+ mi) or city label. Viewers who hide their location get no distance-based matching.
