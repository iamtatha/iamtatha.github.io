-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Backs the /meet-tatha/ form. The browser may only INSERT; nothing is readable
-- with the public anon key. Read requests in the dashboard's Table Editor.

create table if not exists public.meet_requests (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  status      text not null default 'pending',

  name        text not null check (char_length(name) between 1 and 200),
  email       text check (char_length(email) between 3 and 320),
  phone       text check (char_length(phone) between 5 and 30),
  from_place  text not null check (char_length(from_place) <= 200),
  intro       text check (char_length(intro) <= 2000),

  type        text not null check (type in ('Professional', 'Casual', 'Date', 'Come and find out')),
  place       text not null check (char_length(place) <= 200),
  travel      text check (char_length(travel) <= 100),

  meet_date   date not null,
  meet_time   text not null check (meet_time ~ '^\d{2}:\d{2}$'),

  ip          inet,
  user_agent  text,

  -- Either way of reaching them is enough.
  constraint meet_requests_contact check (email is not null or phone is not null)
);

-- The IP is read server-side from the request headers Supabase's proxy sets, so
-- the browser never sends it (and can't forge it). Overrides anything the
-- client put in those columns.
create or replace function public.meet_requests_set_meta()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  headers json := coalesce(nullif(current_setting('request.headers', true), '')::json, '{}'::json);
  fwd text := headers->>'x-forwarded-for';
begin
  begin
    new.ip := nullif(trim(split_part(fwd, ',', 1)), '')::inet;
  exception when others then
    new.ip := null;
  end;
  new.user_agent := left(headers->>'user-agent', 500);
  new.status := 'pending';
  return new;
end;
$$;

drop trigger if exists meet_requests_meta on public.meet_requests;
create trigger meet_requests_meta
  before insert on public.meet_requests
  for each row execute function public.meet_requests_set_meta();

alter table public.meet_requests enable row level security;

drop policy if exists "anyone can request a meeting" on public.meet_requests;
create policy "anyone can request a meeting"
  on public.meet_requests for insert
  to anon
  with check (true);

-- Table-level privileges: insert only, no select/update/delete for the public.
revoke all on public.meet_requests from anon, authenticated;
grant insert on public.meet_requests to anon;
