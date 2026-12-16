# SocialTrader — Project Blueprint

> **Find your trading people.** Discover traders near you, connect with people who trade like you, and build relationships beyond the charts.

This is the strategic "why and what". It changes slowly. Execution lives elsewhere:

| Document | Purpose | Changes |
| --- | --- | --- |
| [PROJECT.md](PROJECT.md) | Vision, strategy, hypotheses | Rarely; when strategy shifts |
| [ROADMAP.md](ROADMAP.md) | Phases, status, rules, changelog | Every PR that changes status |
| [docs/PRD.md](docs/PRD.md) | MVP flows, scope, acceptance criteria, out of scope | When scope changes |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Data models, interfaces, data flows | When code changes them |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Decision log + open questions | Whenever we decide something |
| [AGENTS.md](AGENTS.md) | Rules for AI coding agents | When conventions change |

**How to update this file:** each section carries a status tag. `[Validated]` means backed by user data or a decision entry; `[Hypothesis]` means a proposed starting point. When you learn something, edit the section, flip the tag if it applies, and log the reason in [docs/DECISIONS.md](docs/DECISIONS.md).

---

> **Final vision: SocialTrader is a mobile app.** The web app is the fastest way to build and validate the product, but the end state is native iOS and Android apps (React Native / Expo, Phase 4). Every decision (design, data layer, features) must keep mobile compatibility in mind so the move to native is a port, not a rewrite. See D-017 and the mobile rules in [AGENTS.md](AGENTS.md#5-mobile-compatibility-final-product-is-a-mobile-app).

## 1. Vision & mission `[Hypothesis]`

- **Vision:** no trader has to learn, struggle, or grow alone; every city has a trading community you can find in minutes.
- **Mission:** turn strangers who share an interest in trading into meaningful, lasting connections: accountability partners, co-workers, mentors, friends.
- **Core concept:** help traders **find, connect with, and build relationships with other traders near them.**

## 2. Value proposition & positioning `[Hypothesis]`

- **Discover:** nearby traders, filtered by markets, style, experience.
- **Connect:** compatible peers, with a reason to talk (shared goals, complementary experience).
- **Grow:** shared accountability, co-working, learning, local community.
- **Positioning:** *not* another chart/feed/signal platform. We don't compete with TradingView, Stocktwits, or Discord on content. We own **geographic discovery + compatibility + relationships.**

## 3. Target audience `[Hypothesis]`

- **Primary:** active retail traders (18+), 0–10 yrs experience, in metro areas, trading stocks/options/futures/crypto/forex, who feel isolated and want peers.
- **Secondary:**
  - Newer traders looking for mentors and structure.
  - Experienced traders who want to mentor, or who want serious peers to co-work with.
  - Organizers of local trading meetups and university investment clubs.
- **Not for (initially):** signal sellers, "gurus" selling courses, institutional desks.

## 4. Problems we solve `[Hypothesis]`

1. Trading is lonely; most retail traders know nobody else who trades seriously.
2. Online communities are noisy, anonymous, and full of promotion; hard to find *compatible* people.
3. There's no way to find traders **near you** for coffee, co-working, or meetups.
4. Little accountability → poor discipline, inconsistent journaling, emotional trading.
5. Newer traders can't find mentors; experienced traders can't find peers at their level.

## 5. Competitive landscape & differentiation `[Hypothesis]`

| Alternative | What it does well | Gap we fill |
| --- | --- | --- |
| TradingView | Charts, ideas feed | No relationships, no locality |
| Stocktwits / X | Real-time chatter | Noisy, anonymous, promotional |
| Discord servers | Group chat | Hard to discover; quality varies; no locality |
| Meetup.com | Local events | Not trader-specific; no compatibility |
| Reddit | Discussion | Anonymous; no connection layer |

**Differentiators:** location-aware discovery · trader compatibility matching · 1:1 connection-first (not feed-first) · accountability tooling · privacy-first location.

## 6. Core user journey `[Hypothesis]`

1. **Discover a compatible trader:** location, markets, experience, goals.
2. **Establish a connection:** send an introduction and start chatting.
3. **Build a relationship:** accountability, co-working, shared learning.
4. **Build a trading community:** local groups, meetups, lasting relationships.

Everything we build must strengthen this journey. If we consistently turn strangers into meaningful connections, the product is worth expanding.

## 7. Goals `[Hypothesis]`

- **Short term (0–3 mo):** ship MVP; launch in 1–3 dense cities; prove people connect and chat.
- **Medium term (3–12 mo):** local groups, accountability partners, events; ≥ 3 active cities; first revenue.
- **Long term (1–3 yrs):** the default way traders find each other locally, delivered primarily as **native iOS + Android apps**; sustainable revenue; established local communities with their own leaders.

## 8. MVP requirements & priorities `[Validated — D-009]`

Full detail and acceptance criteria: [docs/PRD.md](docs/PRD.md). Status: [ROADMAP.md](ROADMAP.md).

| Priority | Feature |
| --- | --- |
| P0 | Auth + onboarding (trading preferences, location) |
| P0 | Trader profiles (markets, experience, strategies, goals, availability) |
| P0 | Discovery: location/radius, market, experience filters + remote fallback |
| P0 | Connections: send/accept, manage |
| P0 | Direct messaging + unread notifications |
| P0 | Privacy & safety: location visibility, block/report, admin moderation |
| P1 | Landing page + waitlist (collect geographic demand) |
| P1 | Product analytics: activation, retention, connections, conversations |

## 9. UX, page structure & navigation `[Hypothesis]`

- **Public:** Landing (`/`), Sign in / up (`/auth`), legal pages.
- **Onboarding:** single page, short sections; location privacy explained inline.
- **App (signed in), primary nav:** Discover · Connections · Messages · Profile/Settings.
- **Pages:** Discover (cards + filters, later map), Trader profile, Connections (requests in/out, accepted), Messages (list + thread), Settings (profile, privacy, blocked users, delete account), Admin (reports queue).
- **Principles:** mobile-first; one primary action per screen; empty states always offer a next step (widen radius, go remote, invite a friend); never show exact location.

## 10. Trader compatibility & matching `[Hypothesis — Q-005]`

Score 0–100, computed in SQL, mirrored in a pure TS function for tests:

| Factor | Weight | Method |
| --- | --- | --- |
| Proximity | 30 | Distance decay within chosen radius; remote = 0 but still eligible |
| Market overlap | 20 | Jaccard similarity of `markets` |
| Trading-style overlap | 15 | Jaccard of `strategies` |
| Goal fit | 15 | Same goals score; complementary pairs (mentor ↔ learn) score higher |
| Experience fit | 10 | Same/adjacent level, or a mentor/mentee gap when goals align |
| Availability overlap | 10 | Jaccard of `availability` |

- **Remote fallback:** if < 5 nearby matches and the user is open to remote, fill with top remote matches (proximity weight redistributed).
- **Exclusions:** self, blocked (either way), suspended, already connected/pending.
- **Tuning:** adjust weights using accept-rate and reply-rate per factor once data exists (P2-4).

## 11. Technical architecture `[Validated — D-001…D-008]`

| Component | Technology |
| --- | --- |
| Frontend | React 19 + TypeScript 6 |
| Styling | Tailwind CSS 4 |
| Build | Vite 8 |
| Routing | React Router 8 |
| Database | PostgreSQL + PostGIS (Supabase) |
| Backend | Supabase (RLS + RPC; no custom server) |
| Auth | Supabase Auth |
| Realtime messaging | Supabase Realtime |
| Maps (Phase 2) | MapLibre |
| Hosting | Vercel |
| Analytics / errors | PostHog / Sentry |
| Testing | Vitest (+ Playwright later) |
| Mobile app (final product, Phase 4) | React Native / Expo, sharing types, schemas, scoring and data access with the web app |

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Agent rules: [AGENTS.md](AGENTS.md).

## 12. Data model summary

`profiles` (public-to-members) · `profile_locations` (private, fuzzed) · `waitlist` · `connections` · `conversations` · `messages` · `blocks` · `reports` · `user_roles`. Columns and RLS: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#data-models).

## 13. Security, privacy & moderation `[Validated — D-002]`

- **Location:** stored on a ~2 km grid, fuzzed client- and server-side; shown only as distance bands or city; "hidden" option; never exact.
- **Access control:** RLS on every table, default deny; RPCs check `auth.uid()`; messaging only between accepted connections.
- **Abuse prevention:** rate limits on connection requests, messages, reports; block hides both ways; report → admin queue → suspend.
- **Content rules:** no solicitation of money, signals, paid groups, or "guaranteed returns"; clear "not financial advice" disclaimer.
- **Account safety:** email verification; 18+ attestation; delete account removes profile + location (cascade).
- **Data minimisation:** analytics events carry no PII or location.
- **Safe-meeting guidance** shown before first in-person meetup features (Phase 2).

## 14. Monetization `[Hypothesis]`

No monetization in MVP. Candidate models, in order of fit:
1. **Premium networking** (~$9–15/mo, unvalidated): advanced filters, more daily intros, travel mode, see who's interested.
2. **Organizer tools:** paid features for community/meetup organizers.
3. **Sponsored local events / venue partnerships.**
4. **Education/tool partnerships** (careful vetting; never broker kickbacks for advice).

Hard no: selling signals, pay-to-rank in discovery, selling user data.

## 15. Customer acquisition & launch strategy `[Hypothesis — Q-004]`

The biggest challenge is **network density**, not technology.
- **City-based waitlist** to measure demand; launch only where density is reachable.
- **Concentrated launches:** 1–3 metros first; seed via local trading meetups, university investment clubs, co-working spaces.
- **Community channels:** Reddit/Discord trader communities (value-first, no spam), local events.
- **Referrals:** invite a trading buddy; unlock perks when your city hits thresholds.
- **Remote matching** so early users in thin cities still get value.
- **Founder-led onboarding** of the first 100 users per city.

## 16. Success metrics `[Hypothesis]`

| Metric | Definition | Initial target |
| --- | --- | --- |
| Activation | Onboarded + ≥ 1 connection request within 7 days | ≥ 40% |
| Connection rate | % onboarded with ≥ 1 accepted connection | ≥ 25% |
| Acceptance rate | Accepted / sent requests | ≥ 35% |
| Meaningful conversation | Connection with ≥ 3 messages each way | ≥ 30% of connections |
| Retention | D30 active users | ≥ 20% |
| Density | % of new users with ≥ 3 matches within 25 mi | ≥ 60% in launch cities |
| Safety | Reports per 1,000 messages | Track; investigate spikes |

## 17. Development milestones

Phases, exit criteria, and live status: [ROADMAP.md](ROADMAP.md).
- **Phase 1 (0–3 mo):** MVP: auth, profiles, discovery, connections, messaging, safety, analytics.
- **Phase 2 (3–6 mo):** maps, local groups, accountability partners, compatibility v2, events, referrals.
- **Phase 3 (6–12 mo):** premium, virtual trading rooms, organizer tools, retention, expansion.
- **Phase 4 (12–36 mo):** native iOS + Android apps (the final product), journal integrations, partnerships, established communities.

## 18. Brand name candidates `[Open — Q-006]`

Working name: **SocialTrader**. Check trademark + domain before choosing.

1. SocialTrader 2. TradeCircle 3. TickerTribe 4. TradeNear 5. MarketMates 6. TradeMates 7. The Bull Pen 8. TradeHuddle 9. TraderMeet 10. CandleClub 11. TapeReaders 12. Opening Bell Club 13. PitCrew 14. FloorMates 15. TraderGrid 16. Common Ticker 17. TradeLocal 18. The Floor 19. Tradeside 20. SessionMates 21. PeerPit 22. Market Neighbors 23. TradeKin 24. RiskMates 25. TraderLink 26. ChartBuddies 27. Ticker & Table 28. FillMates 29. TradeNexus 30. BellRingers

## 19. Starter prompt for AI coding agents

Copy, fill in the brackets, and paste:

```
Read AGENTS.md, docs/PRD.md, docs/ARCHITECTURE.md and ROADMAP.md.
Implement roadmap item [ID — feature name].
- Follow the folder conventions and guardrails in AGENTS.md.
- Keep changes limited to [files/folders].
- Add a new migration for any schema change, with RLS and explicit grants.
- Include unit tests covering success and error cases.
- Update docs/ARCHITECTURE.md, ROADMAP.md (status + changelog) and docs/DECISIONS.md as needed.
- Run `npm run check` and give me the exact command to verify the feature.
Ask me before adding dependencies or if anything in the PRD is ambiguous.
```
