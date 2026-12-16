# Architecture

> Living document. ✅ = implemented, 📝 = planned (shape may change). Update in the same change that alters a model, interface, or flow.

## Components

```
Browser (React SPA, Vite, Tailwind)
  pages/  ──►  features/*/components  ──►  features/*/api.ts  ──►  supabase-js
                                                                     │
                     ┌───────────────────────────────────────────────┤
                     ▼                    ▼                          ▼
              Supabase Auth        PostgREST (tables + RPC)    Realtime (messages)
                     └──────────────► Postgres + PostGIS (RLS on every table)
```

- No custom server. Authorization = RLS + `auth.uid()` checks inside RPCs.
- Hosting: Vercel (static SPA). Supabase cloud per environment (local / staging / prod).
- Observability (📝): PostHog (product events), Sentry (errors).

## Data models

### ✅ `profiles` (one per `auth.users` row)
- `id uuid` PK → `auth.users.id` (cascade delete)
- `display_name` 2–40, `bio` ≤ 280, `city_label` 2–80
- `experience_level` ∈ beginner | intermediate | advanced | professional
- `markets[]`, `strategies[]`, `goals[]` (≥ 1 each), `availability[]` — values constrained by CHECK, mirrored in `src/features/profile/constants.ts`
- `open_to_remote bool`, `location_visibility` ∈ approximate | city | hidden
- `onboarded_at`, `created_at`, `updated_at`
- RLS: authenticated can read onboarded profiles + own; insert/update own only.

### ✅ `profile_locations` (private)
- `profile_id` PK → profiles, `location geography(point,4326)` snapped to 0.02° by trigger, GiST index
- RLS: owner only. Never selected by other users; discovery reads it through a `security definer` RPC.

### 📝 Planned
| Table | Key columns | RLS summary |
| --- | --- | --- |
| `waitlist` | email (unique, citext), city_label, created_at | anon insert only; no select |
| `connections` | id, requester_id, addressee_id, status (pending/accepted/declined/withdrawn), intro, timestamps; unique pair | parties read; requester inserts; addressee updates status |
| `conversations` | id, connection_id (unique) | parties of accepted connection |
| `messages` | id, conversation_id, sender_id, body ≤ 2000, created_at, read_at | parties read; sender inserts if connected and not blocked |
| `blocks` | blocker_id, blocked_id, created_at | blocker only |
| `reports` | id, reporter_id, target_user_id, message_id?, reason, note, status | reporter inserts; admins read/update |
| `user_roles` | user_id, role (admin/moderator) | admins only |

## Interfaces

### Client api (TypeScript, all return `Result<T>`)
- ✅ `features/auth/api.ts`: `signUp(creds, redirectTo?)`, `signIn(creds)`, `signOut()`, `getSession()`, `onAuthChange(cb)`
- ✅ `features/profile/api.ts`: `getMyProfile(userId)`, `saveOnboardingProfile(input)`
- 📝 `features/discovery/api.ts`: `discoverTraders(filters, page)`
- 📝 `features/connections/api.ts`: `sendRequest`, `respond`, `withdraw`, `listConnections`
- 📝 `features/messaging/api.ts`: `listConversations`, `listMessages`, `sendMessage`, `subscribeToConversation`, `markRead`
- 📝 `features/safety/api.ts`: `blockUser`, `unblockUser`, `reportUser`

### Postgres RPCs
- ✅ `save_onboarding_profile(p_display_name, p_bio, p_city_label, p_experience_level, p_markets, p_strategies, p_goals, p_availability, p_open_to_remote, p_location_visibility, p_lat?, p_lng?) → profiles` — invoker; upserts profile + location atomically; deletes location when hidden.
- 📝 `discover_traders(p_radius_mi, p_markets, p_experience, p_strategies, p_limit, p_offset) → (profile fields…, distance_band, match_score)` — definer; excludes self/blocked/suspended/connected; never returns coordinates.
- 📝 `send_connection_request(p_addressee, p_intro)` — enforces rate limit + block check.

### Routes
- ✅ `/` landing · `/auth` sign in/up · `/onboarding` (auth) · `/app` (auth + profile) · `*` 404
- 📝 `/discover`, `/traders/:id`, `/connections`, `/messages/:conversationId`, `/settings`, `/admin/reports`

## Data flows

**Sign up → onboarding (✅)**
1. `AuthForm` validates with Zod → `signUp` → Supabase Auth sends confirmation (redirect `/onboarding`).
2. `AuthProvider` subscribes to `onAuthStateChange`; `RequireAuth` gates private routes.
3. `RequireProfile` loads `profiles` row; missing/not onboarded → `/onboarding`.
4. `OnboardingForm`: browser geolocation → **fuzzed immediately** → Zod → `saveOnboardingProfile` → RPC → trigger snaps again → `/app`.

**Discovery (📝)**: filters → `discover_traders` RPC → PostGIS `ST_DWithin` on `profile_locations` + score in SQL → rows with `distance_band` only → cards. If < 5 nearby and user is open to remote, append remote matches.

**Compatibility score (📝, weights are hypotheses)**: proximity 30 · market overlap (Jaccard) 20 · style overlap 15 · goal complementarity 15 (e.g. mentor ↔ learn) · experience fit 10 · availability overlap 10. Implemented in SQL; mirrored as a pure TS function for unit tests.

**Messaging (📝)**: `sendMessage` inserts into `messages` (RLS checks connection + no block) → Realtime `postgres_changes` on `conversation_id` → recipient UI updates and unread count increments.

**Location privacy (✅)**: exact coords exist only in browser memory for one tick → `fuzzCoordinates` (0.02°) → RPC → trigger `ST_SnapToGrid` → stored privately → displayed only as `toDistanceBand` (<5, <10, <25, <50, 50+ mi) or city label.
