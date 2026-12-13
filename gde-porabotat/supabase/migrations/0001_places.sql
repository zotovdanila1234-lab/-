-- «Где поработать»: таблица мест и доступ к ней.
-- Выполнить один раз в Supabase → SQL Editor → New query → Run.
--
-- Скрипт пересоздаёт public.places. Если в таблице уже есть строки,
-- он остановится с ошибкой и ничего не удалит.

do $$
begin
  if to_regclass('public.places') is not null then
    if exists (select 1 from public.places limit 1) then
      raise exception 'В public.places уже есть данные. Удалите их вручную или измените скрипт.';
    end if;
  end if;
end $$;

drop table if exists public.places cascade;

create table public.places (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  address text not null check (length(btrim(address)) > 0),
  map_url text not null default '',
  hours text not null default '',
  wifi smallint not null default 3 check (wifi between 0 and 5),
  outlets text not null default 'few' check (outlets in ('none', 'few', 'many')),
  noise smallint not null default 3 check (noise between 1 and 5),
  seats smallint not null default 3 check (seats between 1 and 5),
  crowded smallint not null default 3 check (crowded between 1 and 5),
  price integer check (price is null or price >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index places_user_id_idx on public.places (user_id);

alter table public.places enable row level security;

create policy places_select_own on public.places
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy places_insert_own on public.places
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy places_update_own on public.places
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy places_delete_own on public.places
  for delete to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.places_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger places_set_updated_at
  before update on public.places
  for each row execute function public.places_set_updated_at();

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.places to authenticated;
revoke all on public.places from anon;
