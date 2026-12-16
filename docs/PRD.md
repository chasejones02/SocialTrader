# PRD — SocialTrader MVP (Phase 1)

> Living document. Update when scope changes; log the reason in [DECISIONS.md](DECISIONS.md). Status per feature lives in [ROADMAP.md](../ROADMAP.md).

## Problem & promise

- Retail traders trade alone; existing platforms (TradingView, Stocktwits, Discord) are feed- or chat-centric and location-blind.
- **Promise:** "Find your trading people." Discover compatible traders nearby → connect → build an ongoing relationship (accountability, co-working, shared learning).
- **Primary user:** active retail trader, 18+, 0–10 yrs experience, wants peers, not signals.
- **Hardest risk:** network density. Every flow must degrade gracefully to remote matches when nobody is nearby.

## Core user flows

1. **Join**: landing → sign up (email + password) → confirm email → onboarding.
2. **Onboard**: display name, city, experience, markets, trading styles, goals, availability, location privacy choice, optional "use my approximate location", open-to-remote → lands in app.
3. **Discover**: see compatible traders sorted by match score; filter by radius, markets, experience, style; nearby first, remote fallback when < 5 nearby.
4. **Connect**: send a request with a short intro note → recipient accepts/declines → both see each other in Connections.
5. **Message**: 1:1 chat between connected users only; realtime; unread badge.
6. **Stay safe**: block (hides both ways, ends chat), report (reason + note) → admin queue; edit location visibility anytime.

## MVP scope & acceptance criteria

| # | Feature | Acceptance criteria |
| --- | --- | --- |
| F0 | Landing + waitlist | Value prop; waitlist form (email + city); stored with dedupe; shows count by city to admins |
| F1 | Auth + onboarding | Sign up/in/out; email confirmation; protected routes; onboarding validates all fields client + DB; profile saved atomically; users without a profile are routed to onboarding; exact coordinates never leave the device |
| F2 | Profile view/edit | View own + others' profiles (no coordinates, distance band only); edit all onboarding fields; delete account |
| F3 | Discovery | Radius filter (5/10/25/50 mi); market, experience, style filters; ranked by compatibility score; remote fallback; excludes blocked users, self, existing connections; paginated |
| F4 | Connections | Send with intro (≤ 300 chars); accept/decline/withdraw; rate limit (e.g. 20 pending/day); list of connections |
| F5 | Messaging | Only between accepted connections; realtime delivery; unread count; message length ≤ 2,000 |
| F6 | Safety & moderation | Block/unblock; report user or message; admin role can view reports, suspend users; suspended users can't log in or appear in discovery |
| F7 | Analytics | Events: signup, onboarding_completed, discovery_viewed, connection_sent/accepted, first_message, message_sent; no PII or location in event payloads |

## Non-functional requirements

- Privacy: location stored on a ~2 km grid, shown as distance bands; city-only or hidden options.
- Security: RLS on every table; all writes scoped to `auth.uid()`; rate limits on requests/messages/reports.
- Performance: discovery query p95 < 300 ms at 10k users; initial JS < 250 kB gzip (code-split later).
- Accessibility: keyboard-navigable forms, labelled inputs, WCAG AA contrast.
- Compliance: "not financial advice" disclaimer; 18+ attestation at signup; privacy policy + terms before public launch.

## Out of scope (MVP)

- Public social feed, posts, charts, comments, likes.
- Trade signals, paid groups, copy trading, selling advice of any kind.
- Brokerage/account linking, P&L verification, journal integrations.
- Group chats, local groups, events/meetups (Phase 2).
- Interactive map view (Phase 2, MapLibre).
- Accountability-partner workflows, check-ins, streaks (Phase 2).
- Payments/subscriptions (Phase 3).
- Native mobile apps (Phase 4); MVP is responsive web only.
- OAuth/social login, phone verification (revisit post-MVP).
- Exact-location features of any kind.
