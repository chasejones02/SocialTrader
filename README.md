# SocialTrader

Find your trading people: discover traders near you, connect with people who trade like you, and build relationships beyond the charts.

## Quick start

Requires Node 24.15+ (see `.nvmrc`). Development uses a hosted Supabase project ([D-010](docs/DECISIONS.md)).

```bash
npm install
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push --remote     # apply migrations to the hosted project
cp .env.example .env.local        # fill in project URL + publishable key
npm run dev                       # http://localhost:5173
npm run check                     # lint + typecheck + tests
```

Discovery uses labelled **mock traders** in `npm run dev` until real users exist. To use real data locally, add `VITE_DATA_SOURCE=supabase` to `.env.local`. Production builds always use Supabase.

In the Supabase dashboard (Authentication → URL Configuration), set the Site URL to `http://localhost:5173` and add `http://localhost:5173/onboarding` as a redirect URL.

A local Docker stack also works (`npm run db:start` / `npm run db:reset`) if Docker is installed.

## Docs

- [PROJECT.md](PROJECT.md): vision, strategy, matching, metrics
- [ROADMAP.md](ROADMAP.md): phases, status, rules for updating
- [docs/PRD.md](docs/PRD.md): MVP flows, scope, out of scope
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): data models, interfaces, data flows
- [docs/DESIGN.md](docs/DESIGN.md): design system
- [docs/DECISIONS.md](docs/DECISIONS.md): decision log + open questions
- [AGENTS.md](AGENTS.md): rules for AI coding agents
