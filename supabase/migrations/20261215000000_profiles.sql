-- Feature 1: trader profiles + private, fuzzed location.
-- Option values below MUST match src/features/profile/constants.ts.
-- Location grid size MUST match FUZZ_GRID_DEGREES in src/lib/location.ts.

create extension if not exists postgis with schema extensions;

-- ---------------------------------------------------------------------------
-- profiles: public-to-members trader profile (no coordinates here)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  display_name        text not null check (char_length(display_name) between 2 and 40),
  bio                 text not null default '' check (char_length(bio) <= 280),
  city_label          text not null check (char_length(city_label) between 2 and 80),
  experience_level    text not null check (experience_level in ('beginner', 'intermediate', 'advanced', 'professional')),
  markets             text[] not null check (
                        cardinality(markets) >= 1
                        and markets <@ array['stocks', 'options', 'futures', 'forex', 'crypto', 'etfs', 'commodities', 'bonds']
                      ),
  strategies          text[] not null check (
                        cardinality(strategies) >= 1
                        and strategies <@ array['day_trading', 'swing_trading', 'scalping', 'position_trading',
                                                'long_term_investing', 'options_income', 'algorithmic', 'value']
                      ),
  goals               text[] not null check (
                        cardinality(goals) >= 1
                        and goals <@ array['accountability_partner', 'learn_from_others', 'mentor_others',
                                           'coworking', 'local_meetups', 'share_ideas']
                      ),
  availability        text[] not null default '{}' check (
                        availability <@ array['premarket', 'market_hours', 'after_hours', 'weekends']
                      ),
  open_to_remote      boolean not null default true,
  location_visibility text not null default 'approximate' check (location_visibility in ('approximate', 'city', 'hidden')),
  onboarded_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Signed-in members can read onboarded profiles (and always their own).
create policy "profiles: members read onboarded"
  on public.profiles for select to authenticated
  using (onboarded_at is not null or id = (select auth.uid()));

create policy "profiles: owner insert"
  on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));

create policy "profiles: owner update"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- profile_locations: owner-only. Other users never read this table directly;
-- discovery (Phase 1, feature 2) will expose only distance bands via an RPC.
-- ---------------------------------------------------------------------------
create table public.profile_locations (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  location   extensions.geography(point, 4326) not null,
  updated_at timestamptz not null default now()
);

create index profile_locations_location_idx on public.profile_locations using gist (location);

alter table public.profile_locations enable row level security;

create policy "profile_locations: owner all"
  on public.profile_locations for all to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));

-- Server-side fuzzing: whatever the client sends, store only the snapped point.
create or replace function public.snap_profile_location()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.location := extensions.st_snaptogrid(new.location::extensions.geometry, 0.02)::extensions.geography;
  new.updated_at := now();
  return new;
end;
$$;

create trigger profile_locations_snap
  before insert or update on public.profile_locations
  for each row execute function public.snap_profile_location();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- save_onboarding_profile: atomic upsert of profile + location for the caller.
-- SECURITY INVOKER so RLS still applies.
-- ---------------------------------------------------------------------------
create or replace function public.save_onboarding_profile(
  p_display_name        text,
  p_bio                 text,
  p_city_label          text,
  p_experience_level    text,
  p_markets             text[],
  p_strategies          text[],
  p_goals               text[],
  p_availability        text[],
  p_open_to_remote      boolean,
  p_location_visibility text,
  p_lat                 double precision default null,
  p_lng                 double precision default null
)
returns public.profiles
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  if p_location_visibility = 'approximate' and (p_lat is null or p_lng is null) then
    raise exception 'approximate visibility requires a location' using errcode = '22023';
  end if;

  insert into public.profiles as p (
    id, display_name, bio, city_label, experience_level, markets, strategies, goals,
    availability, open_to_remote, location_visibility, onboarded_at
  ) values (
    v_uid, trim(p_display_name), trim(coalesce(p_bio, '')), trim(p_city_label), p_experience_level,
    p_markets, p_strategies, p_goals, coalesce(p_availability, '{}'), p_open_to_remote,
    p_location_visibility, now()
  )
  on conflict (id) do update set
    display_name        = excluded.display_name,
    bio                 = excluded.bio,
    city_label          = excluded.city_label,
    experience_level    = excluded.experience_level,
    markets             = excluded.markets,
    strategies          = excluded.strategies,
    goals               = excluded.goals,
    availability        = excluded.availability,
    open_to_remote      = excluded.open_to_remote,
    location_visibility = excluded.location_visibility,
    onboarded_at        = coalesce(p.onboarded_at, excluded.onboarded_at)
  returning * into v_profile;

  if p_location_visibility = 'hidden' or p_lat is null or p_lng is null then
    delete from public.profile_locations where profile_id = v_uid;
  else
    insert into public.profile_locations (profile_id, location)
    values (v_uid, extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography)
    on conflict (profile_id) do update set location = excluded.location;
  end if;

  return v_profile;
end;
$$;

revoke all on function public.save_onboarding_profile from public, anon;
grant execute on function public.save_onboarding_profile to authenticated;

-- Explicit grants (do not rely on auto-exposure of new tables). RLS still filters rows.
revoke all on public.profiles, public.profile_locations from anon;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.profile_locations to authenticated;
