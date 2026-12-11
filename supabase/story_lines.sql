-- Finish It story boards (public/finish-it). Run in the Supabase SQL editor.
-- One row per sentence; a board = all rows sharing a story_id; the row with a
-- non-null `title` is the board's first line.
--
-- `ip` is filled in by the database itself from the request headers, so the
-- browser never sends it, and it is NOT readable by the public (column-level
-- grants below) — only you, via the dashboard / service role, can see it.

-- ── Already created the first version (with author + client_id)? Migrate: ──
alter table public.story_lines drop column if exists author;
alter table public.story_lines drop column if exists client_id;
alter table public.story_lines add column if not exists ip text
  default nullif(trim(split_part(coalesce(
    current_setting('request.headers', true)::json ->> 'cf-connecting-ip',
    current_setting('request.headers', true)::json ->> 'x-forwarded-for'), ',', 1)), '');

-- ── Fresh install (skip if the table already exists): ──
create table if not exists public.story_lines (
  id         bigint generated always as identity primary key,
  story_id   uuid        not null,
  title      text        check (title is null or char_length(title) between 1 and 80),
  text       text        not null check (char_length(text) between 1 and 300),
  ip         text        default nullif(trim(split_part(coalesce(
                 current_setting('request.headers', true)::json ->> 'cf-connecting-ip',
                 current_setting('request.headers', true)::json ->> 'x-forwarded-for'), ',', 1)), ''),
  created_at timestamptz not null default now()
);
create index if not exists story_lines_story_idx on public.story_lines (story_id, created_at);

alter table public.story_lines enable row level security;
drop policy if exists "anyone can read"   on public.story_lines;
drop policy if exists "anyone can insert" on public.story_lines;
create policy "anyone can read"   on public.story_lines for select to anon using (true);
create policy "anyone can insert" on public.story_lines for insert to anon with check (true);

-- Public may read every column EXCEPT ip.
revoke select on public.story_lines from anon;
grant  select (id, story_id, title, text, created_at) on public.story_lines to anon;
grant  insert on public.story_lines to anon;
