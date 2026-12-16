-- F3: trader discovery + compatibility scoring.
-- Scoring MUST mirror src/features/discovery/scoring.ts (weights in constants.ts).
-- Coordinates never leave this function: callers get distance bands only.

create or replace function public.array_jaccard(a text[], b text[])
returns numeric
language sql
immutable
parallel safe
set search_path = ''
as $$
  select case
    when (select count(*) from (select unnest(a) union select unnest(b)) u) = 0 then 0
    else (select count(*) from (select unnest(a) intersect select unnest(b)) i)::numeric
       / (select count(*) from (select unnest(a) union select unnest(b)) u)::numeric
  end
$$;

create or replace function public.goals_complement(a text[], b text[])
returns boolean
language sql
immutable
parallel safe
set search_path = ''
as $$
  select ('mentor_others' = any(a) and 'learn_from_others' = any(b))
      or ('learn_from_others' = any(a) and 'mentor_others' = any(b))
$$;

create or replace function public.goal_fit(a text[], b text[])
returns numeric
language sql
immutable
parallel safe
set search_path = ''
as $$
  select greatest(public.array_jaccard(a, b), case when public.goals_complement(a, b) then 1 else 0 end)
$$;

create or replace function public.experience_fit(a_level text, b_level text, a_goals text[], b_goals text[])
returns numeric
language sql
immutable
parallel safe
set search_path = ''
as $$
  with d as (
    select abs(
      array_position(array['beginner', 'intermediate', 'advanced', 'professional'], a_level)
      - array_position(array['beginner', 'intermediate', 'advanced', 'professional'], b_level)
    ) as diff
  )
  select case
    when diff >= 1 and public.goals_complement(a_goals, b_goals) then 1
    when diff = 0 then 1
    when diff = 1 then 0.7
    when diff = 2 then 0.4
    else 0.2
  end
  from d
$$;

create or replace function public.distance_band(miles double precision)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select case
    when miles is null then null
    when miles < 5 then '<5 mi'
    when miles < 10 then '<10 mi'
    when miles < 25 then '<25 mi'
    when miles < 50 then '<50 mi'
    else '50+ mi'
  end
$$;

-- Ranked discovery for the caller. With p_trader_id, returns that one trader (if visible)
-- regardless of filters/radius, for the profile page.
create or replace function public.discover_traders(
  p_radius_miles   integer default 25,
  p_markets        text[]  default '{}',
  p_experience     text[]  default '{}',
  p_strategies     text[]  default '{}',
  p_include_remote boolean default true,
  p_trader_id      uuid    default null,
  p_limit          integer default 20,
  p_offset         integer default 0
)
returns table (
  id               uuid,
  display_name     text,
  bio              text,
  city_label       text,
  experience_level text,
  markets          text[],
  strategies       text[],
  goals            text[],
  availability     text[],
  distance_band    text,
  is_remote        boolean,
  match_score      integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_uid    uuid := auth.uid();
  v_me     public.profiles;
  v_my_loc extensions.geography;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  select * into v_me from public.profiles where profiles.id = v_uid and profiles.onboarded_at is not null;
  if not found then
    raise exception 'complete onboarding first' using errcode = '42501';
  end if;

  if p_radius_miles is null or p_radius_miles not in (5, 10, 25, 50) then
    raise exception 'invalid radius' using errcode = '22023';
  end if;

  p_limit  := least(greatest(coalesce(p_limit, 20), 1), 51);
  p_offset := greatest(coalesce(p_offset, 0), 0);

  -- Hidden viewers don't get distance-based matching (symmetry: no peeking while hidden).
  if v_me.location_visibility <> 'hidden' then
    select l.location into v_my_loc from public.profile_locations l where l.profile_id = v_uid;
  end if;

  return query
  with candidates as (
    select
      p.*,
      case
        when v_my_loc is not null and l.location is not null and p.location_visibility <> 'hidden'
          then extensions.st_distance(v_my_loc, l.location) / 1609.344
      end as miles
    from public.profiles p
    left join public.profile_locations l on l.profile_id = p.id
    where p.onboarded_at is not null
      and p.id <> v_uid
      -- TODO(F6): exclude blocked (either direction) and suspended users.
      and (p_trader_id is null or p.id = p_trader_id)
      and (p_trader_id is not null or coalesce(cardinality(p_markets), 0) = 0 or p.markets && p_markets)
      and (p_trader_id is not null or coalesce(cardinality(p_experience), 0) = 0 or p.experience_level = any(p_experience))
      and (p_trader_id is not null or coalesce(cardinality(p_strategies), 0) = 0 or p.strategies && p_strategies)
  ),
  classified as (
    select c.*, coalesce(c.miles <= p_radius_miles, false) as nearby
    from candidates c
  ),
  eligible as (
    select c.*
    from classified c
    where p_trader_id is not null
       or c.nearby
       or (p_include_remote and v_me.open_to_remote and c.open_to_remote)
  ),
  scored as (
    select
      e.*,
      20 * public.array_jaccard(v_me.markets, e.markets)
      + 15 * public.array_jaccard(v_me.strategies, e.strategies)
      + 15 * public.goal_fit(v_me.goals, e.goals)
      + 10 * public.experience_fit(v_me.experience_level, e.experience_level, v_me.goals, e.goals)
      + 10 * public.array_jaccard(v_me.availability, e.availability) as rest
    from eligible e
  ),
  final as (
    select
      s.*,
      (case
        -- numeric round = half away from zero, same as JS Math.round for positives
        when s.nearby then round((30 * greatest(0, 1 - s.miles / p_radius_miles))::numeric + s.rest)
        else round(s.rest * 100 / 70.0)
      end)::integer as score
    from scored s
  )
  select
    f.id,
    f.display_name,
    f.bio,
    f.city_label,
    f.experience_level,
    f.markets,
    f.strategies,
    f.goals,
    f.availability,
    case when f.location_visibility = 'city' then null else public.distance_band(f.miles) end,
    not f.nearby,
    f.score
  from final f
  order by f.nearby desc, f.score desc, f.id
  limit p_limit
  offset p_offset;
end;
$$;

revoke all on function public.discover_traders(integer, text[], text[], text[], boolean, uuid, integer, integer) from public, anon;
grant execute on function public.discover_traders(integer, text[], text[], text[], boolean, uuid, integer, integer) to authenticated;
