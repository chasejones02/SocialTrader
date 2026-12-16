-- F0: city waitlist. Anyone (anon) can join via RPC; nobody can read through the API.
-- Admins read it from the dashboard / service role.

create table public.waitlist (
  id         bigint generated always as identity primary key,
  email      text not null unique
             check (email = lower(email) and char_length(email) between 3 and 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  city_label text not null check (char_length(city_label) between 2 and 80),
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;
-- No policies on purpose: default deny for anon/authenticated. Writes go through join_waitlist.
revoke all on public.waitlist from anon, authenticated;

-- Idempotent and non-enumerating: re-joining succeeds silently and never reveals existing emails.
create or replace function public.join_waitlist(p_email text, p_city_label text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.waitlist (email, city_label)
  values (lower(trim(p_email)), trim(p_city_label))
  on conflict (email) do nothing;
end;
$$;

revoke all on function public.join_waitlist(text, text) from public;
grant execute on function public.join_waitlist(text, text) to anon, authenticated;
